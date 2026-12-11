'use strict';

// The six standalone SVGs in samples/ are the Chinese exports of these same drawings.
const ART_COPY = {
  sample: ['示例', 'Exemple', 'مثال', 'Example'],
  north: ['北', 'N', 'ش', 'N'],
  roof: ['平屋顶住宅', 'Maison à toit-terrasse', 'منزل بسطح مستوٍ', 'Flat-roof house'],
  plan: ['屋顶障碍平面', 'Plan des obstacles', 'مخطط عوائق السطح', 'Roof obstacle plan'],
  meter: ['电表与配电箱外观', 'Compteur et tableau', 'العداد ولوحة التوزيع', 'Meter and panel exteriors'],
  equipment: ['设备安装立面', 'Élévation des équipements', 'واجهة تركيب المعدات', 'Equipment elevation'],
  route: ['线缆走线剖面', 'Coupe du cheminement', 'مقطع مسار الكابلات', 'Cable routing section'],
  bill: ['电费账单', 'Facture d’électricité', 'فاتورة الكهرباء', 'Electricity bill'],
  isometric: ['等轴示意', 'AXONOMÉTRIE', 'منظور محوري', 'AXONOMETRIC VIEW'],
  top: ['屋顶俯视', 'VUE EN PLAN', 'مسقط علوي', 'PLAN VIEW'],
  exterior: ['外部正视 · 保持关箱', 'VUE DE FACE · COFFRETS FERMÉS', 'واجهة خارجية، الصناديق مغلقة', 'FRONT VIEW · ENCLOSURES CLOSED'],
  front: ['墙面正视 · 间距以设备手册为准', 'VUE DE FACE · SELON LA NOTICE', 'واجهة أمامية، تُراجع تعليمات الجهاز', 'FRONT VIEW · CHECK EQUIPMENT MANUAL'],
  section: ['剖面 · 沿墙布线', 'COUPE · PASSAGE EN FAÇADE', 'مقطع، مسار بمحاذاة الجدار', 'SECTION · WALL ROUTE'],
  parapet: ['女儿墙', 'Acrotère', 'سور السطح', 'Parapet'],
  stair: ['楼梯间入口', 'Accès escalier', 'مدخل الدرج', 'Stair access'],
  tank: ['屋面水箱', 'Réservoir', 'خزان المياه', 'Water tank'],
  dish: ['卫星天线', 'Parabole', 'طبق استقبال', 'Satellite dish'],
  meterBox: ['电表箱', 'Coffret compteur', 'صندوق العداد', 'Meter box'],
  panel: ['配电箱', 'Tableau fermé', 'لوحة التوزيع', 'Distribution box'],
  conduit: ['穿线管', 'Gaine', 'أنبوب الكابلات', 'Conduit'],
  inverter: ['壁挂逆变器', 'Onduleur mural', 'عاكس جداري', 'Wall inverter'],
  battery: ['落地电池', 'Batterie au sol', 'بطارية أرضية', 'Floor battery'],
  clearance: ['通风净空', 'Dégagement', 'فراغ التهوية', 'Air clearance'],
  pv: ['屋面汇线点', 'Départ toiture', 'نقطة تجميع السطح', 'Roof junction'],
  equipmentPoint: ['设备端', 'Équipements', 'نقطة المعدات', 'Equipment'],
  meterPoint: ['电表端', 'Compteur', 'نقطة العداد', 'Meter point'],
  dc: ['直流段', 'Tronçon CC', 'مسار التيار المستمر', 'DC run'],
  ac: ['交流段', 'Tronçon CA', 'مسار التيار المتناوب', 'AC run'],
  supplier: ['示例供电方', 'Fournisseur exemple', 'مزود الكهرباء المثال', 'Example electricity supplier'],
  contract: ['合同号', 'Contrat', 'رقم العقد', 'Contract'],
  meterId: ['表号', 'Compteur', 'رقم العداد', 'Meter'],
  period: ['计费周期', 'Période facturée', 'فترة الفوترة', 'Billing period'],
  consumption: ['用电量', 'Consommation', 'الاستهلاك', 'Electricity used'],
  single: ['单相', 'Monophasé', 'أحادي الطور', 'Single phase'],
  due: ['账单总额', 'Montant total', 'المبلغ الإجمالي', 'Total due'],
  fictitious: ['模拟单据 · 无需付款', 'DOCUMENT FICTIF · SANS PAIEMENT', 'وثيقة افتراضية، لا تُدفع', 'FICTITIOUS DOCUMENT · NO PAYMENT']
};

function sampleSvg(path, lang) {
  const order = ['zh', 'fr', 'ar', 'en'].indexOf(lang);
  const rtl = lang === 'ar';
  const tr = key => ART_COPY[key][order];
  const locale = rtl ? ' direction="rtl" unicode-bidi="embed"' : '';
  const svgText = (x, y, string, options = {}) => {
    const {size = 12, color = '#183844', bold = false, anchor = 'middle', technical = false} = options;
    return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}"${bold ?
      ' font-weight="700"' : ''}${technical ? ' direction="ltr" unicode-bidi="embed" font-family="monospace"' : locale}>${string}</text>`;
  };
  const label = (x, y, key, options) => svgText(x, y, tr(key), options);
  const pin = (x, y, n) => `<circle cx="${x}" cy="${y}" r="8.5" fill="#173b47" stroke="#fcfbf5"/>` +
    svgText(x, y + 3.3, n, {size: 10, color: '#fff', bold: true, technical: true});
  const guide = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#557581" stroke-width=".8"/>`;
  const dimension = (x1, y1, x2, y2, value, x, y) =>
    `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#3c626f" stroke-width=".85"
      marker-start="url(#dim)" marker-end="url(#dim)"/>` +
    `<rect x="${x - value.length * 3.25 - 2}" y="${y - 9.5}" width="${value.length * 6.5 + 4}" height="12" rx="2" fill="#fffdf2"/>` +
    svgText(x, y, value, {size: 10, technical: true, bold: true});
  const arrow = (x, y) => `<path d="M${x} ${y - 13}l-6 21 6-4 6 4Z" fill="#183844"/>
    <path d="M${x} ${y - 11}v15l5 3Z" fill="#78a398"/>` + label(x, y - 17, 'north', {size: 11, bold: true});
  const legend = (keys, y = 245) => keys.map((key, index) => {
    const row = Math.floor(index / 2);
    const side = index % 2;
    const x = (rtl ? 1 - side : side) * 188 + 16;
    return `<rect x="${x}" y="${y + row * 24}" width="180" height="20" rx="3" fill="#e9efea"/>` +
      pin(x + (rtl ? 168 : 12), y + row * 24 + 10, index + 1) +
      label(x + 90, y + row * 24 + 14, key, {size: 12, bold: true});
  }).join('');
  const paper = ({name, view, id, geometry, keys = [], extra = '', height = 302}) => `<svg xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 400 ${height}" xml:lang="${lang}" role="img" aria-labelledby="drawing-title">
  <title id="drawing-title">${tr(name)} · ${tr('sample')}</title>
  <defs>
    <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M12 0H0v12" fill="none" stroke="#dbe4df" stroke-width=".7"/>
    </pattern>
    <pattern id="wall" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <path d="M0 0v5" stroke="#8ca199" stroke-width="1"/>
    </pattern>
    <marker id="dim" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M8 0L0 4l8 4" fill="none" stroke="#3c626f"/>
    </marker>
  </defs>
  <g font-family="system-ui, sans-serif" stroke-linejoin="round">
    <rect width="400" height="${height}" fill="#fbfaf3"/>
    <path d="M0 0h400v38H0Z" fill="#173b47"/>
    ${label(rtl ? 385 : 15, 25, name, {size: 18, bold: true, color: '#fff', anchor: 'start'})}
    <rect x="${rtl ? 12 : 310}" y="9" width="78" height="21" rx="3" fill="#fbdba0"/>
    ${label(rtl ? 51 : 349, 24, 'sample', {size: 12, bold: true})}
    <rect x="12" y="44" width="376" height="${height - 56}" rx="4" fill="url(#grid)" stroke="#b3c5bc"/>
    ${label(21, 61, view, {size: 10, color: '#365665', bold: true, anchor: rtl ? 'end' : 'start'})}
    ${svgText(380, 61, id, {size: 10, color: '#365665', anchor: 'end', technical: true})}
    ${geometry}
    ${legend(keys)}
    ${extra}
  </g></svg>`.replace(/[ \t]+$/gm, '');

  switch (path) {
    case 'samples/roof_overview.svg':
      return paper({name:'roof', view:'isometric', id:'A-01', keys:['parapet', 'stair', 'tank'], geometry:`
        <path d="M94 158l140 63 102-50-139-64Z" fill="#cbd9ce" opacity=".75"/>
        <g stroke="#45616a" stroke-width="1.3">
          <path d="M84 112l143 64v46L84 158Z" fill="#e4c69e"/>
          <path d="M227 176l103-50v46l-103 50Z" fill="#c99d76"/>
          <path d="M84 112l103-50 143 64-103 50Z" fill="#f5e3bf"/>
          <path d="M95 113l91-43 132 57-91 44Z" fill="#e9d4ad"/>
          <path d="M84 112v-8l143 64 103-50v8l-103 50Z" fill="#dbc29f"/>
          <path d="M84 104l103-50 143 64-9 4-134-60-94 46Z" fill="#f5e8cc"/>
          <path d="M187 54v8l134 60" fill="none"/>
          <path d="M120 116l61-30 123 53m-148-9 58-29m-37 42 58-29m-31 43 55-27" fill="none" stroke="#bda98c" stroke-width=".65"/>
          <path d="M160 86l41-20 41 18-42 20Z" fill="#f7ebcf"/>
          <path d="M160 86l40 18v25l-40-18Z" fill="#e6c59e"/>
          <path d="M200 104l42-20v24l-42 21Z" fill="#cda47b"/>
          <path d="M211 104l15-7v20l-15 7Z" fill="#3b5559"/>
          <path d="M201 130l30-14 9 4-31 15Z" fill="#e8d7bf"/>
          <path d="M265 112c0-9 29-9 29 0v19c0 9-29 9-29 0Z" fill="#3f756d"/>
          <ellipse cx="279.5" cy="112" rx="14.5" ry="6" fill="#78a99a"/>
          <path d="M269 117q10 6 21 0m-21 10q10 6 21 0m-11-17v-4" fill="none" stroke="#bed6c7"/>
          <path d="M109 138l19 8v15l-19-8Zm46 21 18 8v15l-18-8Zm91 20 16-8v15l-16 8Zm38-19 17-8v16l-17 8Z" fill="#617878"/>
          <path d="M118 143v15m46 6v15m90-3v15m38-33v15" fill="none" stroke="#e9dbc9"/>
          <path d="M191 173l18 8v27l-18-8Z" fill="#876854"/>
        </g>
        ${arrow(351, 97)}
        ${guide(84, 159, 76, 172)}${guide(227, 222, 219, 235)}
        ${dimension(79, 168, 222, 231, '12.0 m', 149, 199)}
        ${guide(225, 222, 231, 234)}${guide(330, 172, 336, 185)}
        ${dimension(229, 230, 334, 180, '8.0 m', 284, 208)}
        ${guide(99, 87, 105, 113)}${pin(99, 87, 1)}
        ${guide(238, 128, 223, 111)}${pin(238, 128, 2)}
        ${guide(305, 98, 281, 109)}${pin(305, 98, 3)}`});
    case 'samples/roof_obstacles.svg':
      return paper({name:'plan', view:'top', id:'A-02', keys:['tank', 'dish', 'parapet', 'stair'], geometry:`
        <rect x="54" y="76" width="252" height="152" fill="#e9d7b8" stroke="#526e73" stroke-width="1.5"/>
        <rect x="59" y="81" width="242" height="142" fill="#fff8e5" stroke="#526e73"/>
        <rect x="60" y="82" width="240" height="140" fill="url(#grid)"/>
        <circle cx="116" cy="113" r="15" fill="#91b4a5" stroke="#365c60" stroke-width="1.3"/>
        <circle cx="116" cy="113" r="10" fill="none" stroke="#577e78"/>
        <path d="M101 113h30m-15-15v30" stroke="#577e78" stroke-dasharray="2 2"/>
        <path d="M260 111a16 16 0 0 1 21 21l-21-21Zm12 11 8-9m-3 2 5-5" fill="#acc2b6" stroke="#3d6370" stroke-width="1.4"/>
        <rect x="177" y="157" width="76" height="47" fill="#e7c89e" stroke="#52636a" stroke-width="1.3"/>
        <path d="M188 166h49v20h-49Zm7 0v20m7-20v20m7-20v20m7-20v20m7-20v20m7-20v20" fill="none" stroke="#827865"/>
        <path d="M201 204h24m-24 0v-23a23 23 0 0 1 23 23" fill="none" stroke="#3d6370" stroke-width="1.2"/>
        <path d="M202 204h22" stroke="#fff8e5" stroke-width="2"/>
        ${dimension(59, 113, 101, 113, '2.0 m', 80, 104)}
        ${dimension(281, 121, 301, 121, '1.0 m', 291, 103)}
        ${dimension(224, 204, 224, 223, '1.0 m', 260, 217)}
        ${guide(190, 75, 190, 65)}${guide(196, 81, 196, 65)}
        ${dimension(190, 72, 196, 72, '0.24 m', 229, 73)}
        ${pin(115, 137, 1)}${pin(258, 131, 2)}${pin(161, 83, 3)}${pin(212, 196, 4)}
        ${arrow(346, 115)}`});
    case 'samples/meter_exterior.svg':
      return paper({name:'meter', view:'exterior', id:'E-01', keys:['meterBox', 'panel', 'conduit'], geometry:`
        <rect x="54" y="79" width="291" height="153" fill="#efe3ca" stroke="#a8b0a0"/>
        <path d="M54 99h291M54 139h291M54 179h291M54 219h291M73 79v20m0 40v40m0 40v13m255-133v40m0 40v40" stroke="#c7bda6"/>
        <g stroke="#466471" stroke-width="1.4">
          <path d="M118 188v43m95-53v53m79-53v53" fill="none" stroke-width="9"/>
          <path d="M118 188v43m95-53v53m79-53v53" fill="none" stroke="#9cb2ad" stroke-width="5"/>
          <rect x="90" y="89" width="104" height="108" rx="4" fill="#d8e3de"/>
          <rect x="97" y="96" width="90" height="94" rx="2" fill="#f3f5ed"/>
          <rect x="114" y="113" width="58" height="28" rx="2" fill="#506974"/>
          <path d="M122 119h42v11h-42Z" fill="#c6dfce"/>
          <rect x="219" y="100" width="94" height="87" rx="4" fill="#b5c8c0"/>
          <rect x="226" y="106" width="81" height="75" rx="2" fill="#dbe7df"/>
          <rect x="234" y="135" width="5" height="17" rx="1" fill="#466471"/>
          <path d="M242 120h47m-47 5h47m-47 39h47m-47 5h47" stroke="#94aea3"/>
          <path d="M108 187q-1 5 4 5t5-6" fill="none" stroke="#af5b32"/>
        </g>
        <rect x="108" y="153" width="68" height="17" rx="2" fill="#f8e2b9"/>
        ${svgText(142, 165, 'MTR-EX-7788', {size: 9, technical: true, bold: true})}
        ${guide(87, 117, 98, 117)}${pin(78, 117, 1)}
        ${guide(313, 127, 322, 127)}${pin(330, 127, 2)}
        ${guide(292, 213, 313, 213)}${pin(322, 213, 3)}`});
    case 'samples/equipment_location.svg':
      return paper({name:'equipment', view:'front', id:'E-02', keys:['inverter', 'battery', 'clearance'], geometry:`
        <path d="M53 83h280v144H53Z" fill="#ecdfca" stroke="#829490"/>
        <path d="M53 110h280m-280 35h280m-280 35h280M95 83v27m0 35v35m184-70v35m0 35v47" stroke="#c8bda8"/>
        <path d="M39 227h315v9H39Z" fill="url(#wall)" stroke="#829490"/>
        <rect x="107" y="91" width="117" height="115" rx="3" fill="#e6f0e583" stroke="#34796d" stroke-dasharray="5 3"/>
        <g stroke="#3c616a" stroke-width="1.4">
          <rect x="132" y="111" width="68" height="59" rx="5" fill="#d1e2dc"/>
          <rect x="141" y="119" width="50" height="29" rx="3" fill="#e9f3eb"/>
          <path d="M152 130h28m-14 1-6 6h12l-6 7" fill="none"/>
          <path d="M139 156h54m-54 4h54m-51 10v9m13-9v9m24-9v9m11-9v9" fill="none"/>
          <rect x="250" y="156" width="53" height="66" rx="4" fill="#aec6bd"/>
          <path d="M250 178h53m-53 20h53m-46 24v5m39-5v5" fill="none"/>
          <path d="M260 165h10m-10 20h10m-10 20h10" stroke="#e8f2e7"/>
        </g>
        ${dimension(119, 91, 119, 111, '300 mm', 86, 103)}
        ${dimension(119, 170, 119, 206, '300 mm', 86, 191)}
        ${dimension(107, 142, 132, 142, '200 mm', 89, 145)}
        ${dimension(200, 142, 224, 142, '200 mm', 239, 145)}
        ${pin(166, 181, 1)}${pin(277, 211, 2)}${pin(217, 97, 3)}`});
    case 'samples/cable_path.svg':
      return paper({name:'route', view:'section', id:'E-03', keys:['pv', 'equipmentPoint', 'meterPoint'], geometry:`
        <path d="M60 113H327v108H60Z" fill="#f0e2c9" stroke="#57747a" stroke-width="1.5"/>
        <path d="M60 88h8v16h251V88h8v25H60Zm0 112h267v7H60Zm0 17h274v7H60Z" fill="url(#wall)" stroke="#57747a"/>
        <path d="M69 151h249m-249 34h249M128 113v87m120-87v87" fill="none" stroke="#b2b5a4" stroke-width=".85"/>
        <path d="M130 103l30-18h49l-28 18Z" fill="#6d9699" stroke="#355766"/>
        <path d="M145 94h49m-24-9-28 18m40-18-27 18m39-18-27 18" fill="none" stroke="#d8ede3"/>
        <rect x="227" y="94" width="11" height="10" rx="2" fill="#83a999" stroke="#355766"/>
        <rect x="271" y="175" width="28" height="25" rx="3" fill="#d1e2da" stroke="#355766"/>
        <rect x="88" y="174" width="27" height="25" rx="3" fill="#d1e2da" stroke="#355766"/>
        <path d="M94 181h15m-15 4h15m167 0h17m-17 5h17" stroke="#57747a"/>
        <path d="M233 99h73v89h-8" fill="none" stroke="#00695e" stroke-width="3.6"/>
        <path d="M272 189h-12v19H120v-19h-5" fill="none" stroke="#a34c25" stroke-width="3.6" stroke-dasharray="7 4"/>
        ${pin(230, 81, 1)}${pin(285, 162, 2)}${pin(102, 162, 3)}
        ${svgText(269, 121, '12 m', {technical:true, bold:true, color:'#00695e'})}
        ${svgText(185, 200, '8 m', {technical:true, bold:true, color:'#91381b'})}`,
        extra:`<path d="M78 280h27" stroke="#00695e" stroke-width="3"/>
          ${label(154, 284, 'dc', {bold: true})}
          <path d="M212 280h27" stroke="#a34c25" stroke-width="3" stroke-dasharray="6 3"/>
          ${label(290, 284, 'ac', {bold: true})}`});
    case 'samples/bill_sample.svg': {
      const text = (left, y, key, options = {}) => label(rtl ? 400 - left : left, y, key,
        {anchor: 'start', ...options});
      const value = (left, y, content, size = 13) => svgText(rtl ? 400 - left : left, y, content,
        {size, anchor: rtl ? 'end' : 'start', technical: true, bold: true});
      return paper({name:'bill', view:'fictitious', id:'B-01', geometry:`
        <rect x="31" y="74" width="338" height="204" rx="5" fill="#fffdf6" stroke="#8da9aa"/>
        <path d="M31 111h338M45 151h310M45 197h310" stroke="#a6b8b4"/>
        <rect x="43" y="212" width="314" height="50" rx="4" fill="#e4eee7"/>
        ${text(47, 98, 'supplier', {bold: true, size: 17})}
        ${text(47, 126, 'contract')}${value(47, 142, 'EX-000123')}
        ${text(215, 126, 'meterId')}${value(215, 142, 'MTR-EX-7788')}
        ${text(47, 167, 'period')}${value(47, 185, '2026-09-01  →  2026-09-30', 11)}
        ${text(302, 183, 'single', {size: 11})}
        ${text(53, 230, 'consumption')}${value(53, 249, '612 kWh', 17)}
        ${text(205, 230, 'due')}${value(205, 249, '1 085,40 MAD', 17)}`});
    }
  }
  throw new Error('Unknown sample drawing: ' + path);
}
