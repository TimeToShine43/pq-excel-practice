importScripts('fflate.js','factory.js')
self.onmessage=({data:{seed,level,stock25}})=>{
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const schema='http://schemas.openxmlformats.org/',office=schema+'officeDocument/2006/relationships',main=schema+'spreadsheetml/2006/main'
 const escapeCell=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const files={},sheets=[],types=[],links=[]
 function add(path,body){files[path]=fflate.strToU8(xml+body)}
 const rels=rows=>'<Relationships xmlns="'+schema+'package/2006/relationships">'+rows.map(([t,p],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+office+'/'+t+'" Target="'+p+'"/>').join('')+'</Relationships>'
 function type(p,t){types.push('<Override PartName="/'+p+'" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+t+'+xml"/>')}
 add('_rels/.rels',rels([['officeDocument','xl/workbook.xml']]))
 function sheet(b,name,heads,rows){
  const width=heads.length
  const i=b+1,file='sheet'+i+'.xml',path='xl/worksheets/'+file,tab='table'+i+'.xml',ref='A1:'+'ABCDE'[width-1]+(rows.length+1)
  type(path,'worksheet');type('xl/tables/'+tab,'table')
  links.push(['worksheet','worksheets/'+file])
  sheets.push('<sheet name="'+name+'" sheetId="'+i+'" r:id="rId'+i+'"/>')
  add('xl/worksheets/_rels/'+file+'.rels',rels([['table','../tables/'+tab]]))
  add('xl/tables/'+tab,'<table xmlns="'+main+'" id="'+i+'" name="Stock'+i+'" displayName="Stock'+i+'" ref="'+ref+'"><autoFilter ref="'+ref+'"/><tableColumns count="'+width+'">'+heads.map((h,k)=>'<tableColumn id="'+(k+1)+'" name="'+escapeCell(h)+'"/>').join('')+'</tableColumns><tableStyleInfo name="TableStyleMedium4" showRowStripes="1"/></table>')
  const data=[heads,...rows].map((r,j)=>'<row r="'+(j+1)+'">'+r.map((v,k)=>'<c r="'+'ABCDE'[k]+(j+1)+'"'+(typeof v==='number'?'><v>'+v+'</v>':' t="inlineStr"><is><t xml:space="preserve">'+escapeCell(v)+'</t></is>')+'</c>').join('')+'</row>').join('')
  add(path,'<worksheet xmlns="'+main+'" xmlns:r="'+office+'"><dimension ref="'+ref+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="5" width="21" customWidth="1"/></cols><sheetData>'+data+'</sheetData><tableParts count="1"><tablePart r:id="rId1"/></tableParts></worksheet>')
  postMessage({sheet:i})
 }
 if(stock25)sheet(0,'База',stock25.header,stock25.rows)
 else factory.create(seed,level,sheet)
 type('xl/workbook.xml','sheet.main')
 add('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+office+'"><bookViews><workbookView/></bookViews><sheets>'+sheets.join('')+'</sheets></workbook>')
 add('xl/_rels/workbook.xml.rels',rels(links))
 add('[Content_Types].xml','<Types xmlns="'+schema+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+types.join('')+'</Types>')
 const result=fflate.zipSync(files,{level:3})
 postMessage({result},[result.buffer])
}
