const fs=require('fs'),esbuild=require('esbuild')
const file=f=>fs.readFileSync(f), b64=f=>file(f).toString('base64')
const font=(name,w)=>b64('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2')
const js=esbuild.buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
let page=file('src/index.html').toString().replace('@han',b64('fonts/han.woff')).replace('@poster',b64('generated_images/'+'exec-cd39fab3-4688-4b4f-b813-1cb1824ab32f.png')).replace('@oldboys',b64('generated_images/exec-892b857e-a5b0-4fcd-9526-0e1c9e9374c3.png')).replace('@crews',b64('generated_images/exec-3295a77f-9455-40cf-a92d-88bf2836a856.png')).replace('@triads',b64('generated_images/exec-845681be-311d-45f9-abce-04f2633125d4.png')).replace('@display',font('barlow-condensed',900)).replace('@body',font('barlow',700))
page=page.replace('@newCrews',b64('generated_images/tech-punks.png'))
page=page.replace('@boroughs',b64('generated_images/eblock-turks.png'))
const sheets=Array.from({length:11},(_,i)=>{
 const image='url(data:image/webp;base64,'+b64('generated_images/loadout-'+i+'.webp')+')'
 return i===10?'.fitting{--utility:'+image+'}':'.fitting[data-crew="'+i+'"]{--sheet:'+image+'}'
})
const loadout=file('src/loadout.css').toString().replace('@equipmentPictures',sheets.join('\n'))
page=page.replace('/*loadout*/',()=>loadout)
page=page.replace('/*shop*/',()=>file('src/shop.css').toString())
page=page.replace('/*driving*/',()=>file('src/drive.css').toString())
const stops=fs.readdirSync('stops').filter(f=>f.endsWith('.jpg')).sort()
page=page.replace('@stops',()=>stops.map(f=>'<img alt="" id="stop'+f.slice(0,-4)+'" src="data:image/jpeg;base64,'+b64('stops/'+f)+'">').join(''))
const surfaces=fs.readdirSync('materials').filter(f=>f.endsWith('.webp')).sort()
page=page.replace('@surfaces',()=>surfaces.map(f=>'<img alt="" id="tex-'+f.slice(0,-5)+'" src="data:image/webp;base64,'+b64('materials/'+f)+'">').join(''))
const samples=Object.fromEntries(fs.readdirSync('audio').filter(f=>f.endsWith('.mp3')).map(f=>[f.slice(0,-4),b64('audio/'+f)]))
page=page.replace('@audioBank',()=>JSON.stringify(samples))
const license=mod=>mod+'\n'+file('node_modules/'+mod+'/LICENSE'+(mod==='webrtc-adapter'?'.md':''))
const licenses=file('materials/README.md').toString()+'\n'+file('fonts/LICENSE').toString().replace(/\r\n/g,'\n')+'\n'+['three','@fontsource/barlow','@fontsource/barlow-condensed'].map(license).join('\n')
const peerLicenses=['peerjs','eventemitter3','webrtc-adapter','sdp','peerjs-js-binarypack','@msgpack/msgpack'].map(license).join('\n')
fs.writeFileSync('index.html',page.replace('</body>',()=>'<template id="licenses">'+(licenses+'\n'+peerLicenses).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>').replace('/*game*/',()=>js))

const studio=esbuild.buildSync({entryPoints:['src/studio.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
const preview=file('src/studio.html').toString().replace('@display',font('barlow-condensed',900)).replace('@body',font('barlow',700))
fs.writeFileSync('Cast.html',preview.replace('/*game*/',()=>'<script>'+studio+'</script><template id="licenses">'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template>'))
