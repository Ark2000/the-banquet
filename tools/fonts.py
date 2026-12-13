"""Subset free fonts to the characters in the game's text and sign painter."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib.instancer import instantiateVariableFont
import hashlib,sys,re
text=''.join(p.read_text('utf8') for p in Path('game').rglob('*') if p.suffix in ['.js','.html','.css','.json'])
text+=''.join(chr(i) for i in range(32,127))+'零一二三四五六七八九十〇第壹贰叁肆伍陆柒捌玖拾廿一二三四五六七八九十百千万億號★·○〇●甲乙丙丁✓◇□■┊…–—△▽＋－'
text=''.join(sorted(set(text)))
key=hashlib.sha256(text.encode()).hexdigest()
stamp=Path('work/subset.sha')
if stamp.exists() and stamp.read_text()==key and len(list(Path('game/fonts').glob('*.woff2')))==3:sys.exit()
for name,source,w in [('Ink','work/ma.ttf',None),('Song','C:/Windows/Fonts/NotoSerifSC-VF.ttf',540),('Grotesk','C:/Windows/Fonts/NotoSansSC-VF.ttf',480)]:
 font=TTFont(source)
 opts=subset.Options()
 opts.layout_features=['kern','liga','locl']
 opts.hinting=False
 sub=subset.Subsetter(opts)
 sub.populate(text=text)
 sub.subset(font)
 if w:font=instantiateVariableFont(font,{'wght':w},inplace=True)
 # Rename the subsets. A subset isn't the upstream typeface distribution.
 for record in font['name'].names:
  if record.nameID in [1,4,6,16]:record.string=('Baishi'+name).encode(record.getEncoding())
 font.flavor='woff2'
 font.save('game/fonts/'+name+'.woff2')
stamp.write_text(key)

