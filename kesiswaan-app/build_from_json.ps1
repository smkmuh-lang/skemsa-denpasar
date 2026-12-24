$ErrorActionPreference = "Stop"

$workspace = "c:\Users\user\.gemini\antigravity\scratch\kesiswaan-app"
$jsonPath = Join-Path $workspace "exam_data.json"
$outputDocx = Join-Path $workspace "SAS_Ganjil_DKV_Kelas_X_SMK_Muhammadiyah_Denpasar.docx"
$tempFolder = Join-Path $env:TEMP "docx_json_$(Get-Random)"

$data = Get-Content $jsonPath -Raw -Encoding UTF8 | ConvertFrom-Json

if (Test-Path $tempFolder) { Remove-Item -Recurse -Force $tempFolder }
New-Item -ItemType Directory -Path (Join-Path $tempFolder "_rels") -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $tempFolder "word\_rels") -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $tempFolder "word\media") -Force | Out-Null

$logoSrc = Join-Path $workspace "logo-smk-300.png"
if (-not (Test-Path $logoSrc)) { $logoSrc = Join-Path $workspace "logo-smk.png" }
Copy-Item $logoSrc (Join-Path $tempFolder "word\media\logo.png") -Force

# [Content_Types].xml
$contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + "`n" +
'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' + "`n" +
'  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' + "`n" +
'  <Default Extension="xml" ContentType="application/xml"/>' + "`n" +
'  <Default Extension="png" ContentType="image/png"/>' + "`n" +
'  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' + "`n" +
'  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' + "`n" +
'</Types>'
[System.IO.File]::WriteAllText((Join-Path $tempFolder "[Content_Types].xml"), $contentTypes, [System.Text.Encoding]::UTF8)

# _rels/.rels
$rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + "`n" +
'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + "`n" +
'  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' + "`n" +
'</Relationships>'
[System.IO.File]::WriteAllText((Join-Path $tempFolder "_rels\.rels"), $rels, [System.Text.Encoding]::UTF8)

# word/_rels/document.xml.rels
$docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + "`n" +
'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + "`n" +
'  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + "`n" +
'  <Relationship Id="rIdLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.png"/>' + "`n" +
'</Relationships>'
[System.IO.File]::WriteAllText((Join-Path $tempFolder "word\_rels\document.xml.rels"), $docRels, [System.Text.Encoding]::UTF8)

# word/styles.xml
$styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + "`n" +
'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' + "`n" +
'  <w:docDefaults>' + "`n" +
'    <w:rPrDefault>' + "`n" +
'      <w:rPr>' + "`n" +
'        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>' + "`n" +
'        <w:sz w:val="22"/>' + "`n" +
'        <w:szCs w:val="22"/>' + "`n" +
'        <w:lang w:val="id-ID"/>' + "`n" +
'      </w:rPr>' + "`n" +
'    </w:rPrDefault>' + "`n" +
'    <w:pPrDefault>' + "`n" +
'      <w:pPr>' + "`n" +
'        <w:spacing w:line="240" w:lineRule="auto" w:after="40"/>' + "`n" +
'      </w:pPr>' + "`n" +
'    </w:pPrDefault>' + "`n" +
'  </w:docDefaults>' + "`n" +
'</w:styles>'
[System.IO.File]::WriteAllText((Join-Path $tempFolder "word\styles.xml"), $styles, [System.Text.Encoding]::UTF8)

# Build XML
function Escape-Xml([string]$t) {
    if ([string]::IsNullOrEmpty($t)) { return "" }
    return $t.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;').Replace("'", '&apos;')
}

$sb = New-Object System.Text.StringBuilder

[void]$sb.AppendLine('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>')
[void]$sb.AppendLine('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">')
[void]$sb.AppendLine('<w:body>')

# KOP SURAT
$kop = @'
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9600" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none"/>
      <w:left w:val="none"/>
      <w:bottom w:val="double" w:sz="18" w:space="0" w:color="000000"/>
      <w:right w:val="none"/>
      <w:insideH w:val="none"/>
      <w:insideV w:val="none"/>
    </w:tblBorders>
    <w:tblCellMar>
      <w:top w:w="80" w:type="dxa"/>
      <w:left w:w="80" w:type="dxa"/>
      <w:bottom w:w="120" w:type="dxa"/>
      <w:right w:w="80" w:type="dxa"/>
    </w:tblCellMar>
  </w:tblPr>
  <w:tr>
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="1600" w:type="dxa"/>
        <w:vAlign w:val="center"/>
      </w:tcPr>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:line="240" w:after="0"/></w:pPr>
        <w:r>
          <w:drawing>
            <wp:inline distT="0" distB="0" distL="0" distR="0">
              <wp:extent cx="1080000" cy="1080000"/>
              <wp:docPr id="1" name="Logo"/>
              <wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>
              <a:graphic>
                <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                  <pic:pic>
                    <pic:nvPicPr>
                      <pic:cNvPr id="0" name="logo.png"/>
                      <pic:cNvPicPr/>
                    </pic:nvPicPr>
                    <pic:blipFill>
                      <a:blip r:embed="rIdLogo"/>
                      <a:stretch><a:fillRect/></a:stretch>
                    </pic:blipFill>
                    <pic:spPr>
                      <a:xfrm><a:off x="0" y="0"/><a:ext cx="1080000" cy="1080000"/></a:xfrm>
                      <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                    </pic:spPr>
                  </pic:pic>
                </a:graphicData>
              </a:graphic>
            </wp:inline>
          </w:drawing>
        </w:r>
      </w:p>
    </w:tc>
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="8000" w:type="dxa"/>
        <w:vAlign w:val="center"/>
      </w:tcPr>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:line="240" w:after="20"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr><w:t>MAJELIS DIKDASMEN DAN PNF</w:t></w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:line="240" w:after="20"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr><w:t>PIMPINAN DAERAH MUHAMMADIYAH KOTA DENPASAR</w:t></w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:line="240" w:after="20"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:t>SEKOLAH MENENGAH KEJURUAN MUHAMMADIYAH DENPASAR</w:t></w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:line="220" w:after="20"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t>AKREDITASI A &quot;UNGGUL&quot; Nomer Izin Sekolah: 420/202/IV-B/DISPMPT/2019  NPSN: 69987343</w:t></w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:line="220" w:after="20"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="17"/><w:szCs w:val="17"/></w:rPr><w:t>Alamat: Jl. Pulau Batanta No. 80, Denpasar – Bali 80113 | Email: smkmuhammadiyahdps58@gmail.com</w:t></w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:line="220" w:after="0"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="17"/><w:szCs w:val="17"/></w:rPr><w:t>Website: www.smkmuhdps.sch.id | Program Studi: 1. Kuliner  2. Perhotelan  3. Multimedia/DKV</w:t></w:r>
      </w:p>
    </w:tc>
  </w:tr>
</w:tbl>
'@
[void]$sb.AppendLine($kop)

# JUDUL
[void]$sb.AppendLine("<w:p><w:pPr><w:jc w:val=""center""/><w:spacing w:line=""240"" w:after=""20""/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=""26""/><w:szCs w:val=""26""/></w:rPr><w:t>$(Escape-Xml $data.title)</w:t></w:r></w:p>")
[void]$sb.AppendLine("<w:p><w:pPr><w:jc w:val=""center""/><w:spacing w:line=""240"" w:after=""80""/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=""24""/><w:szCs w:val=""24""/></w:rPr><w:t>$(Escape-Xml $data.academic_year)</w:t></w:r></w:p>")

# INFO TABLE
$subjEsc = Escape-Xml $data.subject
$gradeEsc = Escape-Xml $data.grade
$dateEsc = Escape-Xml $data.day_date
$timeEsc = Escape-Xml $data.time

$infoTbl = @"
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9600" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
      <w:left w:val="none"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
      <w:right w:val="none"/>
      <w:insideH w:val="none"/>
      <w:insideV w:val="none"/>
    </w:tblBorders>
    <w:tblCellMar>
      <w:top w:w="60" w:type="dxa"/>
      <w:left w:w="100" w:type="dxa"/>
      <w:bottom w:w="60" w:type="dxa"/>
      <w:right w:w="100" w:type="dxa"/>
    </w:tblCellMar>
  </w:tblPr>
  <w:tr>
    <w:tc>
      <w:tcPr><w:tcW w:w="4800" w:type="dxa"/></w:tcPr>
      <w:p><w:pPr><w:spacing w:line="220" w:after="0"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:t>Mata Pelajaran : </w:t></w:r><w:r><w:rPr><w:sz w:val="21"/></w:rPr><w:t>$subjEsc</w:t></w:r></w:p>
      <w:p><w:pPr><w:spacing w:line="220" w:after="0"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:t>Kelas / Program: </w:t></w:r><w:r><w:rPr><w:sz w:val="21"/></w:rPr><w:t>$gradeEsc</w:t></w:r></w:p>
    </w:tc>
    <w:tc>
      <w:tcPr><w:tcW w:w="4800" w:type="dxa"/></w:tcPr>
      <w:p><w:pPr><w:spacing w:line="220" w:after="0"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:t>Hari / Tanggal : </w:t></w:r><w:r><w:rPr><w:sz w:val="21"/></w:rPr><w:t>$dateEsc</w:t></w:r></w:p>
      <w:p><w:pPr><w:spacing w:line="220" w:after="0"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:t>Waktu          : </w:t></w:r><w:r><w:rPr><w:sz w:val="21"/></w:rPr><w:t>$timeEsc</w:t></w:r></w:p>
    </w:tc>
  </w:tr>
</w:tbl>
<w:p><w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr></w:p>
"@
[void]$sb.AppendLine($infoTbl)

# PETUNJUK UMUM
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="20"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:t>Petunjuk Umum:</w:t></w:r></w:p>')
$idx = 1
foreach ($ins in $data.instructions) {
    $insEsc = Escape-Xml $ins
    [void]$sb.AppendLine("<w:p><w:pPr><w:ind w:left=""360"" w:hanging=""360""/><w:spacing w:line=""240"" w:after=""10""/></w:pPr><w:r><w:rPr><w:sz w:val=""20""/></w:rPr><w:t>$idx. $insEsc</w:t></w:r></w:p>")
    $idx++
}
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr></w:p>')

# PILIHAN GANDA
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="20"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>I. SOAL PILIHAN GANDA (30 BUTIR)</w:t></w:r></w:p>')
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="20"/></w:rPr><w:t>Pilihlah salah satu jawaban yang paling tepat dengan memberi tanda silang (X) pada huruf A, B, C, D, atau E pada lembar jawaban!</w:t></w:r></w:p>')

# BAB 1 SUBHEADER
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/><w:color w:val="003366"/></w:rPr><w:t>BAB 1 – Technopreneur di Bidang Desain Komunikasi Visual (Nomor 1 s.d. 15)</w:t></w:r></w:p>')

foreach ($q in $data.pg_questions) {
    if ($q.no -eq 16) {
        [void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/><w:color w:val="003366"/></w:rPr><w:t>BAB 2 – Perkembangan Teknologi, Industri, Dunia Kerja &amp; Isu Global di Bidang DKV (Nomor 16 s.d. 30)</w:t></w:r></w:p>')
    }
    $qEsc = Escape-Xml $q.q
    [void]$sb.AppendLine("<w:p><w:pPr><w:keepNext/><w:ind w:left=""360"" w:hanging=""360""/><w:spacing w:line=""240"" w:after=""20""/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=""21""/></w:rPr><w:t>$($q.no). </w:t></w:r><w:r><w:rPr><w:sz w:val=""21""/></w:rPr><w:t>$qEsc</w:t></w:r></w:p>")
    for ($i = 0; $i -lt $q.ops.Count; $i++) {
        $op = $q.ops[$i]
        $opEsc = Escape-Xml $op
        $keepNext = if ($i -lt ($q.ops.Count - 1)) { "<w:keepNext/>" } else { "" }
        [void]$sb.AppendLine("<w:p><w:pPr>$keepNext<w:ind w:left=""720""/><w:spacing w:line=""240"" w:after=""10""/></w:pPr><w:r><w:rPr><w:sz w:val=""20""/></w:rPr><w:t>$opEsc</w:t></w:r></w:p>")
    }
    [void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="20"/></w:pPr></w:p>')
}

# ESSAY
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:before="80" w:after="20"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>II. SOAL URAIAN / ESSAY (ANALISIS STUDI KASUS)</w:t></w:r></w:p>')
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="20"/></w:rPr><w:t>Petunjuk: Bacalah setiap studi kasus di bawah ini dengan seksama, kemudian berikan analisis dan solusi yang kritis, komprehensif, dan sistematis sesuai konsep DKV!</w:t></w:r></w:p>')

foreach ($eq in $data.essay_questions) {
    $tEsc = Escape-Xml $eq.title
    $cEsc = Escape-Xml $eq.case
    $qEsc = Escape-Xml $eq.question
    
    [void]$sb.AppendLine("<w:p><w:pPr><w:keepNext/><w:spacing w:line=""240"" w:after=""20""/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=""22""/><w:color w:val=""003366""/></w:rPr><w:t>$tEsc</w:t></w:r></w:p>")
    
    $callout = @"
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9600" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="none"/>
      <w:left w:val="single" w:sz="24" w:space="0" w:color="005691"/>
      <w:bottom w:val="none"/>
      <w:right w:val="none"/>
      <w:insideH w:val="none"/>
      <w:insideV w:val="none"/>
    </w:tblBorders>
    <w:tblCellMar>
      <w:top w:w="120" w:type="dxa"/>
      <w:left w:w="200" w:type="dxa"/>
      <w:bottom w:w="120" w:type="dxa"/>
      <w:right w:w="200" w:type="dxa"/>
    </w:tblCellMar>
  </w:tblPr>
  <w:tr>
    <w:trPr>
      <w:cantSplit/>
    </w:trPr>
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="9600" w:type="dxa"/>
        <w:shd w:val="clear" w:color="auto" w:fill="F0F4F8"/>
      </w:tcPr>
      <w:p>
        <w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr>
        <w:r>
          <w:rPr><w:b/><w:sz w:val="21"/><w:szCs w:val="21"/><w:color w:val="005691"/></w:rPr>
          <w:t>STUDI KASUS $($eq.no):</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr>
        <w:r>
          <w:rPr><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr>
          <w:t>$cEsc</w:t>
        </w:r>
      </w:p>
    </w:tc>
  </w:tr>
</w:tbl>
<w:p><w:pPr><w:spacing w:line="240" w:after="20"/></w:pPr></w:p>
"@
    [void]$sb.AppendLine($callout)
    [void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="10"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:t>Pertanyaan:</w:t></w:r></w:p>')
    
    $lines = $qEsc -split "`n"
    foreach ($line in $lines) {
        [void]$sb.AppendLine("<w:p><w:pPr><w:spacing w:line=""240"" w:after=""30""/></w:pPr><w:r><w:rPr><w:sz w:val=""21""/></w:rPr><w:t>$line</w:t></w:r></w:p>")
    }
    [void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="60"/></w:pPr></w:p>')
}

# PAGE BREAK
[void]$sb.AppendLine('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')

# KUNCI JAWABAN & RUBRIK PENILAIAN
[void]$sb.AppendLine('<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:line="240" w:after="20"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>LAMPIRAN: KUNCI JAWABAN &amp; RUBRIK PENILAIAN</w:t></w:r></w:p>')
[void]$sb.AppendLine('<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:line="240" w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/><w:color w:val="555555"/></w:rPr><w:t>(PEGANGAN GURU MATA PELAJARAN DASAR-DASAR DKV)</w:t></w:r></w:p>')

[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="20"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/></w:rPr><w:t>A. Kunci Jawaban Soal Pilihan Ganda (Skor Maksimal: 60 = @ 2 Poin)</w:t></w:r></w:p>')

$ansTable = @'
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9600" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="6" w:space="0" w:color="000000"/>
      <w:left w:val="single" w:sz="6" w:space="0" w:color="000000"/>
      <w:bottom w:val="single" w:sz="6" w:space="0" w:color="000000"/>
      <w:right w:val="single" w:sz="6" w:space="0" w:color="000000"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
      <w:insideV w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
    </w:tblBorders>
  </w:tblPr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="E0E0E0"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>No. 1 - 5</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="E0E0E0"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>No. 6 - 10</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="E0E0E0"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>No. 11 - 15</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="E0E0E0"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>No. 16 - 20</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="E0E0E0"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>No. 21 - 25</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="E0E0E0"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>No. 26 - 30</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:t>1. B</w:t></w:p><w:p><w:t>2. C</w:t></w:p><w:p><w:t>3. C</w:t></w:p><w:p><w:t>4. B</w:t></w:p><w:p><w:t>5. C</w:t></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:t>6. B</w:t></w:p><w:p><w:t>7. B</w:t></w:p><w:p><w:t>8. B</w:t></w:p><w:p><w:t>9. C</w:t></w:p><w:p><w:t>10. B</w:t></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:t>11. B</w:t></w:p><w:p><w:t>12. C</w:t></w:p><w:p><w:t>13. D</w:t></w:p><w:p><w:t>14. B</w:t></w:p><w:p><w:t>15. D</w:t></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:t>16. B</w:t></w:p><w:p><w:t>17. B</w:t></w:p><w:p><w:t>18. C</w:t></w:p><w:p><w:t>19. B</w:t></w:p><w:p><w:t>20. B</w:t></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:t>21. B</w:t></w:p><w:p><w:t>22. B</w:t></w:p><w:p><w:t>23. B</w:t></w:p><w:p><w:t>24. A</w:t></w:p><w:p><w:t>25. B</w:t></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:t>26. B</w:t></w:p><w:p><w:t>27. B</w:t></w:p><w:p><w:t>28. C</w:t></w:p><w:p><w:t>29. A</w:t></w:p><w:p><w:t>30. B</w:t></w:p></w:tc>
  </w:tr>
</w:tbl>
<w:p><w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr></w:p>
'@
[void]$sb.AppendLine($ansTable)

[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="20"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/></w:rPr><w:t>B. Pedoman Penskoran Soal Uraian / Essay (Skor Maksimal: 40 = @ 8 Poin)</w:t></w:r></w:p>')

foreach ($rb in $data.rubrics) {
    $rTitle = Escape-Xml $rb.title
    [void]$sb.AppendLine("<w:p><w:pPr><w:spacing w:line=""240"" w:after=""10""/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=""21""/><w:color w:val=""003366""/></w:rPr><w:t>$rTitle</w:t></w:r></w:p>")
    foreach ($pt in $rb.points) {
        $ptEsc = Escape-Xml $pt
        [void]$sb.AppendLine("<w:p><w:pPr><w:ind w:left=""360"" w:hanging=""360""/><w:spacing w:line=""240"" w:after=""10""/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=""20""/></w:rPr><w:t>• </w:t></w:r><w:r><w:rPr><w:sz w:val=""20""/></w:rPr><w:t>$ptEsc</w:t></w:r></w:p>")
    }
    [void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="10"/></w:pPr></w:p>')
}

[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:before="40" w:after="10"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/></w:rPr><w:t>PERHITUNGAN NILAI AKHIR:</w:t></w:r></w:p>')
[void]$sb.AppendLine('<w:p><w:pPr><w:spacing w:line="240" w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:t>Nilai Akhir = Skor Pilihan Ganda (Maks 60) + Skor Soal Essay (Maks 40) = 100</w:t></w:r></w:p>')

# Close
[void]$sb.AppendLine('</w:body>')
[void]$sb.AppendLine('</w:document>')

$docXmlPath = Join-Path $tempFolder "word\document.xml"
[System.IO.File]::WriteAllText($docXmlPath, $sb.ToString(), [System.Text.Encoding]::UTF8)

# Create ZIP / DOCX with forward slashes for all entry paths
if (Test-Path $outputDocx) { Remove-Item -Force $outputDocx }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zipStream = [System.IO.File]::Create($outputDocx)
$archive = New-Object System.IO.Compression.ZipArchive($zipStream, [System.IO.Compression.ZipArchiveMode]::Create)

$allFiles = Get-ChildItem -Path $tempFolder -Recurse -File
foreach ($f in $allFiles) {
    $relPath = $f.FullName.Substring($tempFolder.Length + 1).Replace('\', '/')
    $entry = $archive.CreateEntry($relPath, [System.IO.Compression.CompressionLevel]::Optimal)
    $entryStream = $entry.Open()
    $fileBytes = [System.IO.File]::ReadAllBytes($f.FullName)
    $entryStream.Write($fileBytes, 0, $fileBytes.Length)
    $entryStream.Close()
}
$archive.Dispose()
$zipStream.Close()

Remove-Item -Recurse -Force $tempFolder

$fi = Get-Item $outputDocx
Write-Host "DOCX SUCCESS: $($fi.FullName) ($($fi.Length) bytes)"
