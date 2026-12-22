import zipfile
import xml.etree.ElementTree as ET

docx = zipfile.ZipFile('Mini_Project_Report_1.1.docx')
tree = ET.fromstring(docx.read('word/document.xml'))
namespaces = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

with open('docx_output.txt', 'w', encoding='utf-8') as f:
    for p in tree.findall('.//w:p', namespaces):
        text = "".join([n.text for n in p.findall('.//w:t', namespaces) if n.text])
        if text:
            f.write(text + '\n')
