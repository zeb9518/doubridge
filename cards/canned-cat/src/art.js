// All of the packaging is drawn in local coordinates, with the lid on its own hinge.
const art = (() => {
  const ink='#4a302a', navy='#214f78'
  function svg(box,s,cls=''){
    return `<svg class="${cls}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${s}</svg>`
  }
  const iconPaths={
    audio:'<path d="M3 10h4l6-5v18l-6-5H3Z" fill="currentColor"/><path d="M18 10q4 4 0 8m4-12q8 8 0 16"/>',
    muted:'<path d="M3 10h4l6-5v18l-6-5H3Z" fill="currentColor"/><path d="m19 11 6 6m0-6-6 6"/>',
    book:'<path fill="#79cff4" d="M14 7Q8 3 2 5v17q6-2 12 1 6-3 12-1V5q-6-2-12 2Z"/><path d="M14 7v15M6 10l4 1m8 0 4-1"/>',
    back:'<path d="M25 14H4l9 9M4 14l9-9" stroke-width="3.4"/>',
    die:'<g transform="rotate(-13 14 14)"><rect x="3" y="3" width="22" height="22" rx="5" fill="#fff9e9"/><path stroke-width="4.2" d="M9 9h.1M19 19h.1M14 14h.1M9 19h.1M19 9h.1"/></g>',
    redo:'<path stroke-width="3" d="M6 10a10 10 0 1 1 0 10M5 4v7h7"/>',
    heart:'<path fill="currentColor" stroke="#fff9e9" d="M14 25C6 20 1 15 2 9q2-10 12-3Q24-1 26 9c1 6-5 12-12 16Z"/>',
    paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="12" rx="3" ry="4" transform="rotate(-25 4 12)"/><ellipse cx="10" cy="6" rx="3" ry="4.3"/><ellipse cx="18" cy="6" rx="3" ry="4.3"/><ellipse cx="24" cy="12" rx="3" ry="4" transform="rotate(25 24 12)"/><path d="M14 12C9 12 3 20 5 24s6 1 9 1 7 3 9-1-4-12-9-12"/></g>',
    star:'<path d="m14 1 4 8 9 2-6 6 1 9-8-4-8 4 1-9-6-6 9-2Z" fill="#ffdb55"/>',
    glint:'<path d="M14 1Q16 12 25 14 16 16 14 27 12 16 3 14 12 12 14 1Z" fill="currentColor" stroke="none"/>',
    lines:'<path d="M19 10 10 3m5 13L2 15m16 6-7 4" stroke-width="3.8"/>'
  }
  function icon(key){return svg('0 0 28 28',`<g stroke="currentColor" stroke-width="2.4">${iconPaths[key]}</g>`,key)}
  function logo(){
    // Rounded hand lettering. Paint each outline behind all three glyphs.
    const chars=[
      ['translate(10 20) rotate(-10 40 40)','M11 7 4 21M9 14H27M4 34H28M17 15V57M5 45V62L27 56V44M27 56V64 M35 12H78M46 5V18M66 5V18M36 25H51V36H36Z M62 25H77V36H62Z M45 43 33 56M43 47V79M44 49H77M59 43 62 48V76M45 58H74M45 67H74M44 77H79'],
      ['translate(114 9)','M15 9 30 17M9 27 24 35M4 47H79M53 5C54 52 45 66 10 78M49 57 76 77'],
      ['translate(216 20) rotate(10 40 40)','M5 10C25 25 28 81 16 79L8 77M27 6 3 33M20 39 4 55M33 19H80M44 7 45 31M69 6 68 30 M35 40H77V76H35Z M56 41V74M35 58H77']
    ]
    let g=''
    for(const [y,width,color] of [[7,26,'#254e81'],[2,26,'#327bc1'],[0,23,'#368ed2'],[0,8.6,'#fffdf4']]){
      g+=`<g transform="translate(0 ${y})" stroke="${color}" stroke-width="${width}">${chars.map(([t,d],i)=>`<path stroke-width="${i===0&&width===8.6?7.1:width}" d="${d}" transform="${t}"/>`).join('')}</g>`
    }
    return svg('-9 -7 330 135',g,'logo')
  }
  const labels=[
    // sardines and cresting waves
    `<path fill="#2b68ac" d="M9 34Q108 60 211 34V111Q110 137 9 111Z"/>
    <path stroke="#a4e5ef" stroke-width="3" d="M16 58Q53 73 77 65M144 66Q175 73 204 58M17 66Q42 76 63 73M157 73Q186 76 203 66"/>
    <path fill="#59b7ce" d="M12 89q21 10 32 0t31 1 33 1 33 2 33-3 34-3v22Q112 140 12 109Z"/>
    <path stroke="#fff7dc" stroke-width="5" d="M16 97q14 10 29 2t32 2 33 1 32 0 33-2 29-6"/>
    <g transform="rotate(-6 108 79)" stroke="${ink}" stroke-width="3.6">
    <path fill="#fff9e5" d="M49 79Q84 36 145 73l27-14-4 20 3 21-26-14Q87 120 49 79Z"/>
    <path fill="#52bccb" stroke="none" d="M66 68Q99 48 144 75L83 79Z"/>
    <path d="M84 64q13 18-1 31M101 63l5 15m10-13 4 12m10-8 3 7" /><circle cx="71" cy="77" r="4" fill="${ink}"/></g>
    <g fill="#fff8cf"><circle cx="34" cy="77" r="5"/><circle cx="187" cy="81" r="4"/></g>`,
    // vintage tomato label
    `<path fill="#ec5244" d="M9 34Q108 60 211 34V111Q110 137 9 111Z"/>
    <path fill="#fff4cd" d="M11 69Q109 93 209 69v27Q112 120 11 96Z"/>
    <path stroke="#ef9a5c" stroke-width="2.8" d="M18 57q36 12 67 10M137 67q38 1 65-10"/>
    <path fill="#fff5d7" stroke="${ink}" stroke-width="3.3" d="M60 81C59 34 164 35 160 81 158 135 62 130 60 81Z"/>
    <g stroke="${ink}" stroke-width="3.7"><path fill="#ff6753" d="M110 66C63 50 68 107 108 109S154 50 110 66Z"/>
    <path fill="#75b957" d="m109 64-17-7 6 10-13 7 18-1 5 11 7-12 16 4-10-10 7-8-14 5 1-11-8 1Z"/></g>
    <path stroke="#fff0be" stroke-width="5" d="M88 82q0 7 5 10"/><path fill="#f58248" d="m33 77 4 6 8 2-6 4 1 8-7-5-6 3 1-7-6-6 8 1Zm153 0-4 6-8 2 6 4-1 8 7-5 6 3-1-7 6-6-8 1Z"/>`,
    // sunny paw custard
    `<path fill="#229d98" d="M9 34Q108 60 211 34V111Q110 137 9 111Z"/>
    <path stroke="#72ceaf" stroke-width="9" d="M29 48 27 113M51 50l-3 67M171 48l3 69M192 46l3 65"/>
    <path fill="#ffdb65" stroke="${ink}" stroke-width="3" d="M58 59Q107 45 161 59L158 104Q111 126 61 104Z"/>
    <path stroke="#fff6d8" stroke-width="3" d="M66 65q40-11 87 0l-2 34q-42 17-82 0Z"/>
    <g transform="translate(86 59) scale(1.72)" color="#804829">${iconPaths.paw}</g>
    <path stroke="#fff7d4" stroke-width="4" d="M30 76l9 9 7-8m-15 9 8 9 7-9M175 77l8 8 8-9m-16 10 8 9 8-9"/>`
  ]
  // Fruit, seafood and dessert tins get their own printed wrappers.
  const specials=[
    ['#ff8879','#ffddd3','#fff5d9',
     '<path fill="#fd4f58" d="M110 63C63 43 83 104 110 109Q141 97 137 74Q134 55 110 63Z"/><path fill="#74b553" d="M109 61 93 54 99 64 89 71 104 69 110 77 116 69 131 70 122 63 128 54 114 61 109 53Z"/><path d="M100 78v1m19-1v1m-9 6v1m-9 4v1m16 2v1" stroke="#fff7c3"/>'],
    ['#7852ab','#bc91e6','#412f6c',
     '<path fill="#ffdf66" d="m110 52 10 18 22 4-16 15 2 20-18-10-19 10 3-21-16-14 22-4Z"/><path stroke="#fff7b5" d="m91 77 11-2 6-10"/>'],
    ['#ffb639','#ffea91','#fffbdd',
     '<path fill="#ffdb42" d="M87 86C82 67 102 55 123 62Q147 64 132 91Q122 108 104 102L89 105Z"/><path d="M124 65Q126 46 145 52Q143 70 124 65" fill="#60b36a"/><path d="M95 81q0-9 11-11" stroke="#fffdec" stroke-width="5"/>'],
    ['#45b8d5','#acecf3','#fff5d5',
     '<path fill="white" d="M96 60H122V70Q132 76 132 86V105H88V85Q88 77 96 70Z"/><rect x="92" y="55" width="35" height="10" rx="4" fill="#ff6861"/><path d="M92 84Q110 76 128 84V99Q110 104 92 99Z" stroke="none" fill="#48a4db"/><path d="m110 98-7-6q-2-9 7-5 9-4 7 5Z" stroke="none" fill="#fff"/>'],
    ['#e05a48','#ffa365','#22466c',
     '<path fill="#ff986e" d="M93 100Q63 57 114 56C154 54 149 105 113 99Q95 90 113 84Q126 83 119 75T96 94L105 108 86 104 76 94Z"/><path stroke="#ffefd8" d="M91 68l7 6m9-13 1 8m17-7-4 9"/><circle fill="#422523" r="3" cx="132" cy="83"/>'],
    ['#479677','#aadf9b','#fff6d7',
     '<ellipse cx="110" cy="101" rx="37" ry="7" fill="white"/><path fill="#ffce4c" d="M78 97 88 69Q110 56 132 69L141 97Q114 110 78 97Z"/><path fill="#ae6436" d="m84 79 4-10q21-13 44 0l4 12q-13-8-16 1t-14 0-22-3Z"/><circle cx="108" cy="62" r="8" fill="#ff5b5c"/>']
  ]
  specials.forEach(([base,stripe,badge,drawing],i)=>{
    const texture=[
      '<path d="M22 52l34 64M48 55l33 63M146 55l30 58M172 50l28 56" stroke-width="10"/>',
      '<path d="M25 74h23m-12-12v24m134 3h23m-12-12v24M49 98h2m108-31h2" stroke-width="7"/>',
      '<path d="M17 65q23 10 52 9m82-1q26 0 53-10M17 89q23 10 52 9m82 0q26 0 53-10" stroke-width="9"/>',
      '<path d="M28 50v57M52 57v57m116-57v57m23-64v57M18 71l49 9m87 0 49-9M18 95l49 9m87 0 49-9" stroke-width="10"/>',
      '<path d="M18 68h48m87 0h50M18 95h48m87 0h50" stroke-width="8"/>',
      '<path d="M24 65h1m18 16h1m12-16h1m-30 33h1m30 3h1m104-33h1m25-6h1m-14 19h1m-16 18h1m27-4h1" stroke-width="11"/>'
    ][i]
    labels.push(`<path fill="${base}" d="M9 34Q108 60 211 34V111Q110 135 9 111Z"/>
      <g stroke="${stripe}">${texture}</g>
      <ellipse cx="110" cy="80" rx="52" ry="36" fill="${badge}" stroke="${ink}" stroke-width="3.4"/>
      <g stroke="${ink}" stroke-width="3.6">${drawing}</g>`)
  })
  function tin(kind,closed){
    const base=svg('0 0 220 136',`
    <path fill="#f5cb77" stroke="${ink}" stroke-width="5" d="M6 28 11 107Q0 115 21 120C66 135 155 135 200 120Q219 115 209 107L214 28Z"/>
    ${labels[kind]}
    <path d="M11 41 15 108C49 126 171 126 205 108L210 41" stroke="${ink}" stroke-width="3.8"/>
    <path d="M15 46 20 106 37 111 34 50M202 45l-2 61-15 4 3-61" fill="#492239" opacity=".15"/>
    <path d="M48 54l3 53" stroke="#fff" stroke-width="11" opacity=".2"/>
    <path d="M23 114q30 9 71 10" stroke="#fff2b0" stroke-width="3"/>
    <ellipse cx="110" cy="29" rx="106" ry="22" fill="#f9cf7d" stroke="${ink}" stroke-width="5"/>
    <ellipse cx="110" cy="28" rx="96" ry="15.5" fill="#643d34" stroke="#ab6934" stroke-width="3"/>
    <path d="M32 41Q69 50 133 47" stroke="#fff0af" stroke-width="4"/>`,'body')
    const lid=closed?svg('0 0 220 136',`
      <ellipse cx="110" cy="27" rx="106" ry="22" stroke="${ink}" stroke-width="5" fill="#f8d383"/>
      <ellipse cx="110" cy="26" rx="93" ry="15" stroke="#ae753d" stroke-width="3" fill="#ffebad"/>
      <path d="M107 17q56-3 80 9-23 9-82 8" stroke="#dfa453" stroke-width="3.4"/>
      <path d="M112 27 73 12C38-2 15 24 53 31L111 35Q123 33 112 27ZM77 23Q49 24 52 17T77 23Z" fill="#fff3c9" stroke="${ink}" stroke-width="4.3" fill-rule="evenodd"/>
      <ellipse cx="103" cy="30" rx="5" ry="2.6" fill="#a66f38"/>`,'lid'):''
    return `<span class="tin">${base}${lid}</span>`
  }
  const cuts=[[10,117,408,323],[423,116,402,324],[834,119,409,321],[8,474,401,323],[412,471,415,325],[832,495,414,300],[10,842,403,322],[417,828,408,336],[832,848,414,316]]
  function cat(id){
    const [x,y,w,h]=cuts[id]
    return `<span class="cat" style="aspect-ratio:${w}/${h};background-size:${125400/w}% auto;background-position:${100*x/(1254-w)}% ${100*y/(1254-h)}%"></span>`
  }
  function kitten(id,kind,closed=false){
    return `<span class="model">${tin(kind,closed)}<span class="peek"><span class="pet">${cat(id)}</span></span></span>`
  }
  return {icon,cat,kitten,tin,logo,cuts}
})()

// Tiny enamel pins for the three-knock surprise.
function pin(id){
  const shapes=[
    '<circle cx="32" cy="30" r="17" fill="#ff943a"/><path d="M31 14Q33 2 49 8Q43 20 31 14Z" fill="#87c95a"/><path d="M21 28q0-5 5-7" stroke="#ffedac"/>',
    '<path d="M44 7A21 21 0 1 0 54 36Q28 37 44 7Z" fill="#ffdc53"/><path d="m49 12 3 6 6 2-6 3-3 6-3-6-6-3 6-2Z" fill="#fff4ab" stroke-width="2"/>',
    '<g fill="#ff7488">'+Array.from({length:5},(_,i)=>'<ellipse cx="32" cy="14" rx="10" ry="12" transform="rotate('+i*72+' 32 27)"/>').join('')+'</g><circle cx="32" cy="27" r="10" fill="#ffdd64"/>',
    '<path d="M48 24Q65 15 57 32L43 37" fill="#fffcde"/><path d="M10 20H51Q50 49 31 47Q11 47 10 20Z" fill="#fffee1"/><ellipse cx="30" cy="20" rx="20" ry="6" fill="#ab6840"/><path d="M26 8l-1-4m10 4 2-4"/>',
    '<path d="M32 25Q1 -5 6 26T32 32Q64 55 58 24T32 25Z" fill="#ff809b"/><circle cx="32" cy="27" r="9" fill="#ffc5cf"/>',
    '<path d="M9 25Q26 6 46 22L58 14V40L46 32Q26 48 9 25Z" fill="#60c9ef"/><path d="M24 25h.1M33 19q6 8 0 16"/>',
    '<path d="M15 38 11 8H51L47 38" fill="#405881"/><path d="M14 27H49V38H14Z" fill="#ff7478"/><rect x="4" y="36" width="55" height="9" rx="4" fill="#466798"/>',
    '<path d="M27 32Q41 13 29 5Q51 3 53 19L36 14" fill="#70ba63"/><circle cx="26" cy="32" r="15" fill="#ff545a"/><path d="M18 29l3-3" stroke="#fff5d7"/>',
    '<path d="M13 44 6 12 23 24 32 6 42 24 58 12 51 44Z" fill="#ffce47"/><path d="m32 24 5 7-5 7-5-7Z" fill="#ff6d85"/>'
  ]
  return '<svg class="pin pin'+id+'" viewBox="0 0 64 52" aria-hidden="true" stroke="#4a302a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none">'+shapes[id]+'</svg>'
}
