param([switch]$Wallpaper)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$markFile = Join-Path $PSScriptRoot '../../public/brand/icon-dark.png'
$mark = [Drawing.Image]::FromFile((Resolve-Path -LiteralPath $markFile).Path)
$outDir = if ($Wallpaper) { Join-Path $PSScriptRoot '../../wallpaper/store-art' } else { $PSScriptRoot }
New-Item -ItemType Directory -Force $outDir | Out-Null

function New-Surface([int]$width, [int]$height, [Drawing.Imaging.PixelFormat]$format) {
    $bitmap = [Drawing.Bitmap]::new($width, $height, $format)
    $drawing = [Drawing.Graphics]::FromImage($bitmap)
    $drawing.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $drawing.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $drawing.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    return $bitmap, $drawing
}

function Paint-Blend($drawing, [Drawing.Rectangle]$bounds, [string]$start, [string]$end, [int]$angle, [int]$radius = 0) {
    $brush = [Drawing.Drawing2D.LinearGradientBrush]::new(
        $bounds, [Drawing.ColorTranslator]::FromHtml($start), [Drawing.ColorTranslator]::FromHtml($end), [single]$angle)
    try {
        if ($radius -eq 0) {
            $drawing.FillRectangle($brush, $bounds)
            return
        }
        $path = [Drawing.Drawing2D.GraphicsPath]::new()
        try {
            $diameter = 2 * $radius
            $path.AddArc($bounds.Left, $bounds.Top, $diameter, $diameter, 180, 90)
            $path.AddArc($bounds.Right - $diameter, $bounds.Top, $diameter, $diameter, 270, 90)
            $path.AddArc($bounds.Right - $diameter, $bounds.Bottom - $diameter, $diameter, $diameter, 0, 90)
            $path.AddArc($bounds.Left, $bounds.Bottom - $diameter, $diameter, $diameter, 90, 90)
            $path.CloseFigure()
            $drawing.FillPath($brush, $path)
        } finally { $path.Dispose() }
    } finally { $brush.Dispose() }
}

try {
    $icon, $graphics = New-Surface 512 512 ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
        if ($Wallpaper) {
            Paint-Blend $graphics ([Drawing.Rectangle]::new(0,0,512,512)) '#111426' '#292447' 35
            Paint-Blend $graphics ([Drawing.Rectangle]::new(172,81,222,324)) '#2761D8' '#66DCFA' 55 41
            Paint-Blend $graphics ([Drawing.Rectangle]::new(119,106,222,324)) '#734BE4' '#FC618D' 58 41
        } else {
            $graphics.DrawImage($mark, [Drawing.Rectangle]::new(0,0,512,512))
        }
        $icon.Save((Join-Path $outDir 'play-icon.png'), [Drawing.Imaging.ImageFormat]::Png)
    } finally { $graphics.Dispose(); $icon.Dispose() }

    $banner, $graphics = New-Surface 1024 500 ([Drawing.Imaging.PixelFormat]::Format24bppRgb)
    try {
        Paint-Blend $graphics ([Drawing.Rectangle]::new(0,0,1024,500)) '#10121F' '#27223F' 24
        if ($Wallpaper) {
            Paint-Blend $graphics ([Drawing.Rectangle]::new(735,72,151,295)) '#2357C6' '#6CE0FE' 145 26
            Paint-Blend $graphics ([Drawing.Rectangle]::new(657,110,151,295)) '#47339F' '#E78CCA' 48 26
            Paint-Blend $graphics ([Drawing.Rectangle]::new(579,147,151,295)) '#FF516F' '#FFC181' 82 26
        } else {
            Paint-Blend $graphics ([Drawing.Rectangle]::new(664,81,231,200)) '#2357C6' '#6CE0FE' 145 31
            Paint-Blend $graphics ([Drawing.Rectangle]::new(619,149,265,209)) '#47339F' '#E78CCA' 18 31
            Paint-Blend $graphics ([Drawing.Rectangle]::new(574,218,272,213)) '#FF516F' '#FFC181' 25 31
        }

        $headingSize = if ($Wallpaper) { 51 } else { 63 }
        $heading = [Drawing.Font]::new('Segoe UI', $headingSize, [Drawing.FontStyle]::Bold, [Drawing.GraphicsUnit]::Pixel)
        $subtitle = [Drawing.Font]::new('Segoe UI', 25, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
        $muted = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#C8CAE5'))
        try {
            $title = if ($Wallpaper) { "Gradient Vault`nWallpapers" } else { "Gradient`nVault" }
            $caption = if ($Wallpaper) { 'Solid colors and gradients' } else { 'Create and save CSS gradients' }
            $graphics.DrawString($title, $heading, [Drawing.Brushes]::White, [Drawing.PointF]::new(91,103))
            $graphics.DrawString($caption, $subtitle, $muted, [Drawing.PointF]::new(96,293))
        } finally { $heading.Dispose(); $subtitle.Dispose(); $muted.Dispose() }
        $banner.Save((Join-Path $outDir 'play-feature-graphic.png'), [Drawing.Imaging.ImageFormat]::Png)
    } finally { $graphics.Dispose(); $banner.Dispose() }
} finally { $mark.Dispose() }
