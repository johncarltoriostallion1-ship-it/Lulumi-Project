$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$port = 5500
$prefix = "http://localhost:$port/"
$mime = @{
  '.html'='text/html; charset=utf-8'; '.css'='text/css'; '.js'='application/javascript';
  '.svg'='image/svg+xml'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg';
  '.webp'='image/webp'; '.ico'='image/x-icon'; '.json'='application/json'; '.woff2'='font/woff2'
}
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
try { $listener.Start() } catch {
  Write-Host "Could not start on port $port. Maybe it's already running? Open $prefix" -ForegroundColor Yellow
  Start-Process $prefix; Read-Host "Press Enter to close"; exit
}
Write-Host ""
Write-Host "  Lulumi website is LIVE at $prefix" -ForegroundColor Cyan
Write-Host "  Keep this window open. Close it to stop." -ForegroundColor Gray
Write-Host ""
Start-Process $prefix
while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext()
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrEmpty($path)) { $path = 'index.html' }
    $file = Join-Path $root $path
    if ((Test-Path $file -PathType Container)) { $file = Join-Path $file 'index.html' }
    $full = [IO.Path]::GetFullPath($file)
    if ($full.StartsWith($root) -and (Test-Path $full -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($full)
      $ext = [IO.Path]::GetExtension($full).ToLower()
      $ctx.Response.ContentType = $(if ($mime[$ext]) { $mime[$ext] } else { 'application/octet-stream' })
      $ctx.Response.Headers.Add('Cache-Control','no-cache')
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      Write-Host "  200  /$path"
    } else {
      $ctx.Response.StatusCode = 404
      Write-Host "  404  /$path" -ForegroundColor DarkYellow
    }
    $ctx.Response.Close()
  } catch { Write-Host "  error: $_" -ForegroundColor Red }
}
