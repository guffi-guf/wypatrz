"""Nagrania postaci do „Śmiesznego stworka” (gosia), sprawdzone rozpoznawaniem mowy."""
src=open('/home/claude/glos/nagraj_stw.py').read()
q=open('/home/claude/glos/nagraj_quiz.py').read();i=q.index("Z={'Coco'");Zs=q[i:q.index('\n',i)]
src=src[:src.index("I=json.loads")]+Zs+"""
Z.update({'Sticha':'Sticza','Pikachu':'Pikaczu','Spider-Man':'Spajder Men','Spider-Mana':'Spajder Mena','Batman':'Batmen','Batmana':'Batmena','Baymaxa':'Bejmaksa'})
import re
wym=lambda t:re.sub(r'[\\w’-]+',lambda m:Z.get(m[0],m[0]),t)
I=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/home/claude/wypatrz/site/stworek-postacie.js')))"]))
T={}
for i,(a,b,r) in enumerate(I):T[f'p{i}']='Rysujemy '+wym(b)+'!';T[f'w{i}']='A to '+('miała' if r=='z' else 'miał')+' być '+wym(a)+'!'
T.update(pglowa='Narysuj głowę!',pzasady='Kogo rysujemy? Stworka z wyobraźni, czy znaną postać?')
"""+src[src.index("v=silnik("):]
exec(compile(src,'nagraj_pos','exec'))
