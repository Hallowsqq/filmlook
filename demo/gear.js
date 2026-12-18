// The first colour drives the controls, the rest form the swatch under each model.
export const collection = {
  'fujifilm-x100v': ['camera',2020,'range','16614e 679b83 b2ccac eddcaa db925d','차분한 초록빛과 부드러운 햇살','Soft greens and amber sunlight'],
  'golden-hour': ['film',1988,'gold','a44919 ed8823 ffc333 fde8a9 eb4431','따스한 노란빛과 선명한 빨강','Golden light and rich reds'],
  'early-phone': ['phone',2007,'silver','375979 7095ac c4d3d9 f1dfbe b4afa2','은은한 녹색과 거친 그림자','Soft focus and grainy shadows'],
  'sony-dsc-t1': ['camera',2003,'sony','3e559e 7291be b5d7ea f7e4c3 f8897b','차가운 플래시와 빛나는 하이라이트','Cool flash and glowing highlights'],
  'warm-portrait': ['film',1998,'portra','994659 c7777c e9ad93 f7d6b5 a6b69a','화사한 피부 톤과 파스텔 색감','Warm skin and pastel highlights'],
  'leica-m11-monochrom': ['camera',2023,'leica','313234 626262 969696 c4c4c4 f6f6f6','깊은 흑백과 섬세한 디테일','Deep blacks and fine detail'],
  'instant': ['camera',1972,'fold','865435 a98464 e3c29a f1e7cf 8bbab7','바랜 검정과 크림빛 하이라이트','Faded blacks and creamy whites'],
  'canon-g7-x-ii': ['camera',2016,'compact','813f32 c47050 eda278 ffdda6 878c71','살구빛 피부와 또렷한 윤곽','Peachy skin and crisp detail'],
  'phone-2010': ['phone',2010,'black','265872 4284a9 82bcd7 cddae0 f3d9b0','푸른 그림자와 선명한 대비','Blue shadows and crisp contrast'],
  'digicam-2003': ['camera',2001,'canon','9a4c15 dc8d49 f4cb8c 81ada7 548b96','청록빛 그림자와 번지는 빛','Cyan shadows and blooming light'],
  'nokia-7650': ['phone',2002,'nokia','51488f 8277b9 a7b7df d4dae1 c2bd9c','낮은 해상도와 푸른 노이즈','VGA softness and blue noise'],
  'slide-film': ['film',1990,'velvia','006057 17916a 99c652 cecdaa bf4075','짙은 녹음과 생생한 파랑','Rich greens and vivid blues'],
  'classic-bw': ['film',1954,'tri','414243 737474 9e9e9e d2d2d0 f4ce39','거친 입자와 강렬한 흑백','Bold monochrome and coarse grain'],
  disposable: ['camera',1987,'fun','994122 e7422a ffbc19 ffe670 709659','거친 입자 사이로 스며드는 빛','Light leaks and punchy grain'],
  cinema: ['camera',2015,'cine','235566 418693 7ab2b6 f4c68d d57146','청록빛과 주황빛의 영화 같은 대비','Cinematic teal and amber'],
};

export function drawGear(kind, palette) {
  const canvas = document.createElement('canvas');
  canvas.width = 88;
  canvas.height = 56;
  const c = canvas.getContext('2d');
  const ink='#14171a', dark='#262b2e', gray='#515b5e', steel='#a9b3b2', light='#e5e7df', white='#fffef4';
  function box(x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  function round(x,y,w,h,color,r=2) {
    for(let i=0;i<h;i++) {
      const cut=Math.max(0,r-Math.min(i,h-i-1));
      box(x+cut,y+i,w-2*cut,1,color);
    }
  }
  function disk(x,y,r,color) {
    for(let i=-r;i<=r;i++) {
      const a=Math.round(Math.sqrt(r*r-i*i));
      box(x-a,y+i,a*2+1,1,color);
    }
  }
  function dial(x,y,w) {
    box(x,y,w,4,ink);
    for(let i=1;i<w-1;i+=2) box(x+i,y+1,1,2,steel);
  }
  function lens(x,y,r) {
    disk(x,y,r,ink);
    disk(x,y,r-1,gray);
    disk(x,y+1,r-2,ink);
    disk(x,y,r-4,steel);
    disk(x,y,r-5,dark);
    disk(x,y,r-6,ink);
    disk(x,y,r-8,'#344854');
    disk(x+1,y+1,r-9,'#12212a');
    disk(x-3,y-3,2,'#82bebe');
    box(x-4,y-4,2,2,white);
    box(x+3,y+3,3,1,'#627c93');
  }
  round(17,50,54,3,'#17251420',1);
  if(['black','silver','nokia'].includes(kind)) {
    round(31,2,26,49,ink,4);
    round(32,3,24,47,steel,3);
    round(33,4,22,45,kind==='silver'?light:dark,3);
    if(kind==='nokia') {
      round(34,5,20,41,'#5a6993',4);
      box(36,10,16,15,'#ceddc3');
      for(let i=0;i<12;i++) box(37+i%3*5,30+Math.floor(i/3)*4,4,2,light);
    } else {
      if(kind==='silver') box(33,41,22,6,dark);
      disk(37,8,2,ink);box(36,7,1,1,white);
      disk(44,25,3,gray);box(45,20,2,2,gray);
    }
  } else if(['gold','portra','tri','velvia'].includes(kind)) {
    const paper={gold:'#ffbe23',tri:gray,portra:'#e9b65e',velvia:'#2ca96b'}[kind];
    round(37,4,13,7,ink);box(39,5,3,4,gray);
    round(23,9,40,41,ink);
    box(25,13,36,33,paper);
    box(26,14,4,31,'#ffffff5a');box(55,13,6,33,'#00000045');
    box(25,20,36,10,kind==='gold'?'#de3625':kind==='portra'?'#942d58':ink);
    for(let i=0;i<8;i++) box(29+i*3,22,2,4+i%3,white);
    for(let i=0;i<11;i++) box(31+i*2,37,1+i%2,6,ink);
    box(25,10,34,1,gray);box(25,47,34,1,gray);
    box(63,17,10,27,'#693f2b');
    for(let i=0;i<3;i++)for(const y of [18,41])box(64+i*3,y,2,2,light);
  } else if(kind==='fold') {
    round(18,9,52,40,ink,3);round(20,11,48,34,light);
    box(21,13,46,18,'#825142');disk(44,22,10,ink);disk(44,22,6,gray);disk(44,22,4,ink);
    disk(27,23,3,'#d34e36');box(57,15,8,6,ink);box(24,39,40,3,ink);
    palette.forEach((color,i)=>box(39+i*2,32,2,7,color));
  } else {
    const black=['leica','cine','compact'].includes(kind);
    const silver=['canon','sony'].includes(kind);
    const top=black?gray:kind==='fun'?'#ffca31':light;
    if(kind==='cine') {box(23,3,37,10,ink);box(28,5,25,5,white);box(74,18,8,21,gray);}
    if(kind==='range'||black) {dial(21,6,9);dial(34,7,10);}
    dial(13,8,7);
    round(9,10,70,36,ink,3);
    round(10,11,68,34,black?dark:steel);
    round(11,11,65,10,top);
    box(12,12,62,1,black?steel:white);
    box(10,20,68,1,gray);
    box(10,21,68,21,silver?light:kind==='fun'?'#f7c429':dark);
    if(!silver) for(let i=0;i<9;i++) for(let j=0;j<30;j++)box(13+j*2+i%2,23+i*2,1,1,'#00000049');
    box(12,43,63,1,black?gray:white);
    box(12,14,11,4,ink);box(13,15,8,2,steel);
    round(60,13,14,7,ink,1);box(62,14,10,5,gray);box(63,15,7,3,'#253541');box(63,15,3,1,white);
    box(36,14,9,4,gray);box(37,15,7,2,white);
    if(kind==='fun') box(10,31,68,8,'#e93425');
    if(kind==='sony') {box(11,20,65,19,steel);box(13,21,62,1,white);disk(65,16,4,ink);disk(65,16,2,gray);}
    else lens(48,31,kind==='fun'?10:17);
    if(kind==='range'||kind==='canon') round(13,22,7,19,ink);
    disk(26,25,2,kind==='leica'?gray:'#e35b39');
    box(25,24,1,1,white);box(71,26,2,9,gray);
  }
  return canvas;
}
