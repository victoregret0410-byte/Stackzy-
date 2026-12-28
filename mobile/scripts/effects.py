# Synthetic clicks and bubble pops, mono PCM
import math,io,wave,base64,json,struct
clips=[]
for f,t,delta in [(430,.09,-250),(610,.16,510),(830,.19,620),(940,.24,890),(360,.28,-230)]:
 b=io.BytesIO()
 with wave.open(b,'wb') as w:
  w.setparams((1,2,22050,0,'NONE',''))
  for i in range(int(t*22050)):
   x=i/22050
   a=min(1,x*220)*math.exp(-5*x/t)
   w.writeframesraw(struct.pack('<h',int(a*8500*math.sin(math.tau*x*(f+delta*x/(2*t))))))
 clips.append('data:audio/wav;base64,'+base64.b64encode(b.getvalue()).decode())
open('src/clips.ts','w').write('export const clips='+json.dumps(clips))
