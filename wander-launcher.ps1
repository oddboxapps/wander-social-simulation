# Starts and stops Wander. Used by "Start Wander.bat" and "Stop Wander.bat"; there is no need to open this file.
# It stores no password and changes no settings. It only ever closes this game's own server and a tunnel it opened itself.
param(
  [ValidateSet('Start','Stop')] [string]$Action = 'Start',
  [int]$Port = 3001, [string]$TunnelIp = '127.0.0.6', [int]$TunnelPort = 11434, [int]$TunnelWait = 20,
  [switch]$NoBrowser, [switch]$NoPause      # for testing
)
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$serverJs = Join-Path $here 'server.js'
$page = Join-Path $here 'index.html'
$serverTitle = 'Wander server'; $tunnelTitle = 'Wander RIG tunnel'
$forward = "${TunnelIp}:${TunnelPort}:localhost:11434"
# The RIG is optional: a second machine with Ollama, reached through ssh. Its ssh name stands in rig-tunnel.txt; without that file there is no tunnel.
$rig = ''; $rigFile = Join-Path $here 'rig-tunnel.txt'
if (Test-Path -LiteralPath $rigFile) { $rig = ([string](Get-Content -LiteralPath $rigFile -TotalCount 1)).Trim() }
if ($rig -and $rig -notmatch '^[A-Za-z0-9_][A-Za-z0-9_.@-]*$') { Write-Host '  rig-tunnel.txt is skipped: its first line must be only an ssh name, such as  rig  or  user@server' -ForegroundColor Yellow; $rig = '' }
$script:warned = $false

function Say($text, $color = 'Gray') { Write-Host "  $text" -ForegroundColor $color }
function Warn($text) { $script:warned = $true; Say $text 'Yellow' }
function Wait-Key($text) { if (-not $NoPause) { Write-Host ''; [void](Read-Host "  $text") } }
function Stop-Here($lines) { Write-Host ''; foreach ($l in $lines) { Say $l 'Red' }; Wait-Key 'Press Enter to close this window'; exit 1 }

# Asks a local address, without any proxy. Gives the parsed JSON, or nothing.
function Get-Json($url, $ms = 3000) {
  try {
    $q = [Net.HttpWebRequest]::Create($url); $q.Proxy = $null; $q.Timeout = $ms; $q.ReadWriteTimeout = $ms
    $r = $q.GetResponse(); try { $t = (New-Object IO.StreamReader($r.GetResponseStream())).ReadToEnd() } finally { $r.Close() }
    return $t | ConvertFrom-Json
  } catch { return $null }
}
function Get-Process2($id) { Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue }
# The programs that listen on a port (all addresses, or only those that cover one address)
function Get-Owners($port, $ip) {
  $l = @(Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
  if ($ip) { $l = @($l | Where-Object { @($ip, '0.0.0.0') -contains $_.LocalAddress }) }
  foreach ($id in @($l | Select-Object -ExpandProperty OwningProcess -Unique)) { $p = Get-Process2 $id; if ($p) { $p } }
}
# Ready means that Ollama itself answers. An open port is not enough: a tunnel can stay open while the RIG behind it hangs.
function Test-Ollama { $v = Get-Json "http://${TunnelIp}:${TunnelPort}/api/tags" 4000; return [bool]($v -and $v.PSObject.Properties['models']) }
function Wait-Ollama($seconds) { $end = (Get-Date).AddSeconds($seconds); do { if (Test-Ollama) { return $true }; Start-Sleep -Milliseconds 500 } while ((Get-Date) -lt $end); return $false }

# Whose server is it? 'ours' = this folder's server.js (or "server.js" without a folder) and it answers like Wander.
function Get-ServerKind($p) {
  if ($p.Name -ne 'node.exe') { return 'other' }
  $line = [string]$p.CommandLine; $full = $line.IndexOf($serverJs, [StringComparison]::OrdinalIgnoreCase) -ge 0
  $bare = $line -match '(?i)(^|[\s"])(\.[\\/])?server(\.js)?"?\s*$'
  if (-not $full -and -not $bare) { return 'other' }
  $s = Get-Json "http://127.0.0.1:$Port/api/connection" 6000
  if (-not ($s -and $s.PSObject.Properties['rigUrl'] -and $s.PSObject.Properties['localUrl'] -and $s.PSObject.Properties['host'])) { return 'silent' }
  if ($full) { return 'ours' } else { return 'ours-bare' }
}
# Closes a program, together with the titled window that this script opened for it
function Close-Program($p, $title) {
  $w = Get-Process2 $p.ParentProcessId
  if ($w -and $w.Name -eq 'cmd.exe' -and ([string]$w.CommandLine).Contains("title $title ") -and $w.CreationDate -le $p.CreationDate) { Stop-Process -Id $w.ProcessId -Force -ErrorAction SilentlyContinue }
  Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
}
function Wait-PortFree { for ($i = 0; $i -lt 40; $i++) { if (-not @(Get-Owners $Port)) { return $true }; Start-Sleep -Milliseconds 250 }; return $false }
# The tunnel windows that this script opened: a titled cmd window that runs ssh with exactly this forwarding
function Get-OwnTunnels { @(Get-CimInstance Win32_Process -Filter "Name='cmd.exe'" | Where-Object { ([string]$_.CommandLine).Contains("title $tunnelTitle ") -and ([string]$_.CommandLine).Contains($forward) }) }
function Close-Tunnel($w) {
  $kids = @(Get-CimInstance Win32_Process -Filter "ParentProcessId=$($w.ProcessId)" | Where-Object { $_.CreationDate -ge $w.CreationDate -and $_.Name -ne 'conhost.exe' })
  Stop-Process -Id $w.ProcessId -Force -ErrorAction SilentlyContinue
  foreach ($k in $kids) { Stop-Process -Id $k.ProcessId -Force -ErrorAction SilentlyContinue }
}
function Get-PortHelp($p, $kind) {
  $lines = @("Wander cannot start, because another program uses port ${Port}:", "    $($p.Name) (process $($p.ProcessId))", "    $($p.CommandLine)", '')
  if ($kind -eq 'silent') { $lines += 'It may be a Wander server that hangs or that is too old to recognise, so I did not close it.' } else { $lines += 'It is not the server of this game, so I did not close it.' }
  return $lines + 'Close that program yourself, then open Start Wander again.'
}

function Open-Tunnel {
  if (Test-Ollama) {
    if (@(Get-Owners $TunnelPort $TunnelIp | Where-Object { $_.Name -like 'ollama*' })) { Warn "$TunnelIp is answered by Ollama on this PC, not by the RIG. APCs set to the RIG would run here." }
    else { Say 'RIG: ready. The tunnel was already open.' 'Green' }
    return
  }
  $ssh = Get-Command ssh -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $ssh) { Warn 'RIG: not connected, because the program ssh was not found.'; Warn 'Windows has it under Settings > System > Optional features > OpenSSH Client.'; return }
  if (@(Get-Owners $TunnelPort $TunnelIp)) {
    Say 'RIG: the tunnel is open, but Ollama does not answer. Waiting a little, in case the RIG is still starting...'
    if (Wait-Ollama $TunnelWait) { Say 'RIG: ready.' 'Green'; return }
  }
  $old = @(Get-OwnTunnels); if ($old) { Say 'RIG: replacing the tunnel that got stuck.'; foreach ($w in $old) { Close-Tunnel $w }; Start-Sleep -Milliseconds 500 }     # only one that this script opened
  $busy = @(Get-Owners $TunnelPort $TunnelIp) | Select-Object -First 1
  if ($busy) {
    Warn "RIG: the tunnel is open, but no answer comes back. Either the tunnel is stuck or the RIG is not ready."
    Warn "I did not open that tunnel ($($busy.Name), process $($busy.ProcessId)), so I left it alone. Another app may use it."
    Warn 'The game starts anyway and finds the RIG by itself once it answers. If it never does, close that tunnel and open Start Wander again.'; return
  }

  Say 'RIG: opening the tunnel...'
  $log = Join-Path $env:TEMP "wander-tunnel-$PID.log"
  $opts = "-N -T -o ExitOnForwardFailure=yes -o ConnectTimeout=15 -o ServerAliveInterval=15 -o ServerAliveCountMax=3 -L $forward $rig"
  $start = { param($line, $style) Start-Process -FilePath "$env:SystemRoot\System32\cmd.exe" -ArgumentList "/d /s /c `"title $tunnelTitle & $line`"" -WindowStyle $style -PassThru }
  # First without questions, minimised. If ssh wants to ask something, again in a normal window where it can be answered.
  $w = & $start "echo This window is the connection to the RIG. Keep it open while you play. & call `"$($ssh.Source)`" -o BatchMode=yes $opts 2>`"$log`"" 'Minimized'
  $end = (Get-Date).AddSeconds($TunnelWait)
  while ((Get-Date) -lt $end -and -not $w.HasExited) { if (Test-Ollama) { Say 'RIG: ready.' 'Green'; return }; Start-Sleep -Milliseconds 500 }
  $said = ''; try { $f = [IO.File]::Open($log, 'Open', 'Read', 'ReadWrite'); $said = (New-Object IO.StreamReader($f)).ReadToEnd().Trim(); $f.Close() } catch { }
  if ($w.HasExited) {
    Remove-Item -LiteralPath $log -ErrorAction SilentlyContinue
    if ($said -match '(?i)permission denied|host key verification failed|passphrase|authentication fail') {
      Warn 'RIG: ssh needs an answer from you. Look at the window "Wander RIG tunnel".'
      $w = & $start "call `"$($ssh.Source)`" $opts & echo. & echo The connection to the RIG is closed. & pause" 'Normal'
      $end = (Get-Date).AddSeconds([Math]::Max(120, $TunnelWait)); if ($NoPause) { $end = (Get-Date).AddSeconds($TunnelWait) }
      while ((Get-Date) -lt $end -and -not $w.HasExited) { if (Test-Ollama) { $script:warned = $false; Say 'RIG: ready.' 'Green'; return }; Start-Sleep -Milliseconds 500 }
      Warn 'RIG: still not connected.'
    } else { Warn 'RIG: the tunnel could not open.'; if ($said) { Warn "ssh says: $(($said -split "`r?`n")[-1])" } }
  } elseif (@(Get-Owners $TunnelPort $TunnelIp)) { Warn 'RIG: the tunnel is open, but Ollama on the RIG does not answer yet. If the RIG is still starting, just wait.' }
  else { Close-Tunnel (Get-Process2 $w.Id); Warn "RIG: the tunnel could not open within $TunnelWait seconds. Is the RIG switched on?" }
  Warn 'The game starts anyway. APCs on the RIG use the built-in brain until it is connected.'
  if (@(Get-Owners $TunnelPort $TunnelIp)) { Warn 'The game finds the RIG by itself as soon as it answers.' } else { Warn 'To try the RIG again later, just open Start Wander again.' }
}

function Start-Wander {
  foreach ($f in $serverJs, $page) { if (-not (Test-Path -LiteralPath $f)) { Stop-Here @("A file of the game is missing: $f", 'Start Wander.bat must stay in the game folder.') } }
  $node = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $node) { Stop-Here @('Node.js was not found, and the game needs it.', 'Install the LTS version from https://nodejs.org, then open Start Wander again.') }

  # Look at the port first, so nothing is opened for a game that cannot start
  $p = $null; $kind = ''; $owners = @(Get-Owners $Port); $wasRunning = $owners.Count -gt 0; $reuse = $false
  foreach ($p in $owners) { $kind = Get-ServerKind $p; if ($kind -notlike 'ours*') { Stop-Here (Get-PortHelp $p $kind) } }
  if ($rig) { Open-Tunnel }
  if ($wasRunning) {
    # A server of this folder that already runs the newest server.js can stay; anything older makes room
    $p = $owners[0]; $reuse = $kind -eq 'ours' -and $p.CreationDate -gt (Get-Item -LiteralPath $serverJs).LastWriteTime
    if ($reuse) { Say 'Server: already running.' 'Green' }
    else { Say 'Server: replacing the copy that was still running...'; foreach ($o in $owners) { Close-Program $o $serverTitle }; if (-not (Wait-PortFree)) { Stop-Here @("The old server did not close (process $($p.ProcessId)).", 'Close its window yourself, then open Start Wander again.') } }
  }
  if (-not $reuse) {
    Say 'Server: starting...'
    $env:PORT = "$Port"
    $w = Start-Process -FilePath "$env:SystemRoot\System32\cmd.exe" -ArgumentList "/d /s /c `"title $serverTitle & `"$($node.Source)`" `"$serverJs`" & echo. & echo The Wander server has stopped. & pause`"" -WorkingDirectory $here -WindowStyle Minimized -PassThru
    $up = $false; for ($i = 0; $i -lt 60 -and -not $up; $i++) {
      Start-Sleep -Milliseconds 400
      $up = [bool](Get-Json "http://127.0.0.1:$Port/api/connection" 2000)
      if (-not $up -and $i -gt 3 -and -not @(Get-CimInstance Win32_Process -Filter "ParentProcessId=$($w.Id)" | Where-Object { $_.Name -eq 'node.exe' })) { break }
    }
    if (-not $up) { Stop-Here @('The server did not start.', 'Open the window "Wander server" in the taskbar: it shows the reason.') }
    Say 'Server: running.' 'Green'
  }
  # The page is opened as a file, like always: the browser keeps the save for that address
  $open = $true
  if ($wasRunning) {
    Write-Host ''; Say 'The game was already running. If its page is still open, do not open a second one:' 'Yellow'; Say 'two pages would overwrite each other''s save. Refresh the open page with F5 instead.' 'Yellow'
    if ($NoPause) { $open = $false } else { Write-Host ''; $open = (Read-Host '  Type O and Enter to open the page, or only Enter if it is still open') -match '^\s*o' }
  }
  if ($open) { Say "Opening $page"; if (-not $NoBrowser) { Start-Process -FilePath $page } }
  Write-Host ''; Say 'Have fun! The server stays minimised in the taskbar.'; Say 'To stop it, open Stop Wander.'
  if ($script:warned) { Wait-Key 'Press Enter to close this window' } elseif (-not $NoPause) { Start-Sleep -Seconds 6 }
  exit 0
}

function Stop-Wander {
  $stopped = $false
  foreach ($p in @(Get-Owners $Port)) {
    $kind = Get-ServerKind $p
    if ($kind -like 'ours*') { Close-Program $p $serverTitle; $stopped = $true; Say 'Server: stopped.' 'Green' }
    else { Warn "Port $Port is used by $($p.Name) (process $($p.ProcessId)), which I do not recognise as this game's server. I left it running." }
  }
  if (-not $stopped -and -not $script:warned) { Say 'Server: was not running.' }
  $own = @(Get-OwnTunnels)
  if ($own) {
    Start-Sleep -Milliseconds 700
    $users = @(Get-NetTCPConnection -State Established -RemoteAddress $TunnelIp -RemotePort $TunnelPort -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | Where-Object { $_ -gt 4 } | ForEach-Object { Get-Process2 $_ })
    if ($users) { Warn "RIG tunnel: left open, because $(($users | ForEach-Object { $_.Name }) -join ', ') is using it." }
    else { foreach ($w in $own) { Close-Tunnel $w }; Say 'RIG tunnel: closed.' 'Green' }
  } elseif ($rig -and (Test-Ollama)) { Say 'RIG tunnel: left open, because it was not opened by Start Wander.' }
  if ($script:warned) { Wait-Key 'Press Enter to close this window' } elseif (-not $NoPause) { Start-Sleep -Seconds 4 }
  exit 0
}

try { Write-Host ''; if ($Action -eq 'Stop') { Stop-Wander } else { Start-Wander } }
catch { Stop-Here @("Something unexpected went wrong: $($_.Exception.Message)", "(line $($_.InvocationInfo.ScriptLineNumber) of wander-launcher.ps1)") }
