"""Nagrania do Quizu (gosia): 300 pytań z odpowiedziami i zdania wspólne. Każdy kawałek sprawdzony rozpoznawaniem mowy.
1) kawałki do quiz/<skrót>.wav  2) złożenie: audio/quiz/<nr>.mp3 = pytanie + trzy odpowiedzi, a początki w site/quiz-glos.js"""
import sys,subprocess,os,json,re,hashlib,time
from spr import *
O='/home/claude/wypatrz/site/audio/quiz/';W='quiz/';os.makedirs(O,exist_ok=True)
Q=json.loads(subprocess.check_output(['node','-e',"global.window={};require('/home/claude/wypatrz/site/quiz.js');console.log(JSON.stringify(window.QUIZ))"]))
# pytania tylko dla dorosłych (server/quiz-poziomy.js) idą jako 301 i dalej; odpowiedzi alfabetycznie, bo telefon nie wie, która jest dobra
DOR=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/home/claude/wypatrz/server/quiz-poziomy.js').DOROSLI.map(r=>[r[0],...r.slice(1).sort()])))"]));Q+=DOR
# obce imiona zapisane tak, jak się je mówi po polsku
Z={'Coco':'Koko','Miguel':'Migel','Miguela':'Migela','Héctor':'Hektor','Casita':'Kasita','Castillo':'Kastijo','Hacienda':'Hacjenda','Encanto':'Enkanto','Félix':'Feliks','Judy':'Dżudi','Hopps':'Hops','Bunny':'Bani','Rosie':'Rołzi','Rabbit':'Rabit','Nick':'Nik','Wilde':'Łajld','Fransokyo':'Fransokio','Remy':'Remi','Emile':'Emil','Django':'Dżango','McQueen':'Makłin','Luigi':'Luidżi','Doc':'Dok','Carl':'Karl','Carlem':'Karlem','Fredricksen':'Fredriksen','Russell':'Rasel','Kevin':'Kewin','Dug':'Dag','Riley':'Rajli','Bonnie':'Boni','Jessie':'Dżesi','Gronkle’em':'Gronklem','kung-fu':'kung fu','Shifu':'Szifu','Oogway':'Ugłej','Tai':'Taj','Alex':'Aleks','Marty':'Marti','Skipper':'Skiper','Scrat':'Skrat','Crash':'Krasz','Mike':'Majk','Sulley':'Sali','Dash':'Dasz','Jafar':'Dżafar','Rajah':'Radża','Iago':'Jago','Toy':'Toj','Story':'Stori','Buzz':'Baz','Hamm':'Ham','Rex':'Reks','Slinky':'Slinki','Andy':'Endi','WALL-E':'Łolli','EVE':'Ewa','M-O':'Mo','AUTO':'Auto','Mowgli':'Mogli','Mowgliego':'Mogliego','Peter':'Piter','Louie':'Lui','Kaa':'Ka','Maleficent':'Malefisent','Sven':'Swen','Svenem':'Swenem','Oaken':'Ołken','Pascal':'Paskal','Maximus':'Maksimus','Mushu':'Muszu','Triton':'Tryton','Geppetta':'Dżepetta','Scar':'Skar','Shrek':'Szrek','Shreka':'Szreka','Dory':'Dori','Bruce':'Brus','Boo':'Bu','Stich':'Sticz','Stichem':'Sticzem','101':'Sto jeden','Cruella':'Kruella','Naveen':'Nawin','Vaiana':'Wajana','Vaiany':'Wajany','Vaianie':'Wajanie','Jane':'Dżejn','Maui':'Małi','Kristoff':'Kristof','Flynn':'Flin','Shere':'Szir','Khan':'Kan','Baloo':'Balu','Bagheera':'Bagira','Wendy':'Łendi','Alice':'Alis','Ryder':'Rajder','Max':'Maks','Marshall':'Marszal','Skye':'Skaj','Rubble':'Rabel','Chase':'Czejs','Rocky':'Roki','George':'Dżordż','Danny':'Deni','Bluey':'Blui','Muffin':'Mafin','Chilli':'Czili','SpongeBob':'Spondż Bob','SpongeBoba':'Spondż Boba','Jerry':'Dżeri','Bugs':'Bags','Minnie':'Mini','Daisy':'Dejzi','Alvin':'Alwin','McKwacz':'Mak Kwacz','Daffy':'Dafi','Buster':'Baster','Moon':'Mun','Poppy':'Popi','Molly':'Moli','95':'Dziewięćdziesiąt pięć','43':'Czterdzieści trzy','7':'Siedem','4':'cztery','Luca':'Luka','Mei':'Mej','Heihei':'Hej hej','Baymax':'Bejmaks','Linguini':'Lingłini','Gusteau':'Gusto','Skinner':'Skiner','Maurice':'Moris','Paddington':'Padington','Karlsson':'Karlson','Nilsson':'Nilson','Dolittle':'Dulitl','Willy’ego':'Łiliego','Wonki':'Łonki','Pokémon':'Pokemon','Pikachu':'Pikaczu','Bulbasaur':'Bulbazaur','Charmander':'Czarmander','Marinette':'Marinet','Miraculum':'Mirakulum','Popeye':'Popaj','Tweety':'Tłiti','Scooby-Doo':'Skubi Du','Barney':'Barni','Sandy':'Sendi','Shaun':'Szon','Ninja':'Nindża','Arendelle':'Arendel','Agrabah':'Agraba','Flash':'Flesz','Lady':'Lejdi','Spaghetti':'Spageti','Isabela':'Izabela'}
Z.update({'Verne':'Wern','Victor':'Wiktor','Hugo':'Igo','Christian':'Kristian','Bullerbyn':'Bulerbin','Tove':'Tuwe','Jansson':'Janson','Lagerlöf':'Lagerlef','Carlo':'Karlo','Collodi':'Kollodi','Gianni':'Dżanni','Eco':'Eko','Lewis':'Luis','Carroll':'Karol','Barrie':'Bari','Rudyard':'Radjard','Milne':'Miln','Jack':'Dżek','Defoe':'Defo','Kenneth':'Kenet','Grahame':'Grejem','Roald':'Rołald','Dahl':'Dal','Erich':'Erik','Kästner':'Kestner','Otfried':'Otfrid','Preussler':'Projsler','Charliego':'Czarliego','A’Tomka':'Atomka','Disney':'Disnej','Pixar':'Piksar','DreamWorks':'Drimłorks','Zimmer':'Cimer','John':'Dżon','Williams':'Łiliams','Phil':'Fil','Collins':'Kolins','Hayao':'Hajao','Miyazaki':'Mijazaki','Shreku':'Szreku','Shrekowi':'Szrekowi','Stuhr':'Sztur','Peyo':'Pejo','Hergé':'Erże','Zdeněk':'Zdeniek','Švankmajer':'Szwankmajer','Jacob':'Jakob','Johann':'Johan','Friedrich':'Fridrich','Philip':'Filip','Pullman':'Pulman','Baggins':'Bagins','Saphira':'Safira','Harry’ego':'Hariego','Pottera':'Potera','Errol':'Erol','Jonathan':'Dżonatan','Swift':'Słift','Snoopy’ego':'Snupiego','Browna':'Brałna','Snoopy':'Snupi','Beagle':'Bigel','Basset':'Baset','Willie':'Łili','Jim':'Dżim','Davis':'Dejwis','Bill':'Bil','Watterson':'Łoterson','1937':'Tysiąc dziewięćset trzydziesty siódmy','1950':'Tysiąc dziewięćset pięćdziesiąty','1964':'Tysiąc dziewięćset sześćdziesiąty czwarty','1995':'Tysiąc dziewięćset dziewięćdziesiąty piąty','1989':'Tysiąc dziewięćset osiemdziesiąty dziewiąty','2001':'Dwa tysiące pierwszy','1994':'tysiąc dziewięćset dziewięćdziesiątego czwartego','1928':'tysiąc dziewięćset dwudziestego ósmego','XVII':'siedemnastym'})
CALE={'Antoine de Saint-Exupéry':'Antuan de Sęt Egziperi','Charles Perrault':'Szarl Pero','Lewis Carroll':'Luis Karol','J. M. Barrie':'Dżej Em Bari','A. A. Milne':'A A Miln','C. S. Lewis':'Si Es Luis','Jean de La Fontaine':'Żan de La Fonten','J. R. R. Tolkien':'Dżej Ar Ar Tolkin','Samwise Gamgee':'Samłajz Gemdżi','B-612':'Be sześćset dwanaście','X-21':'Iks dwadzieścia jeden','M-31':'Em trzydzieści jeden','Lucy Maud Montgomery':'Lusi Mod Montgomeri','Louisa May Alcott':'Luiza Mej Olkot','Frances Hodgson Burnett':'Franses Hodżson Barnet','Na wyspie Wight':'Na wyspie Łajt','Charlotte Brontë':'Szarlot Bronte','Paula Dukasa':'Pola Dikasa','Maurice’a Ravela':'Morisa Rawela','Claude’a Debussy’ego':'Kloda Debisiego','Camille Saint-Saëns':'Kamij Sę Sans','Charles M. Schulz':'Czarls Em Szulc'}
wym=lambda t:CALE.get(t) or re.sub(r'\s+',' ',re.sub(r'[\w’-]+',lambda m:Z.get(m[0],m[0]),re.sub(r'[„”"]','',t))).strip()
WSP={'a':'Odpowiedź a.','b':'Odpowiedź be.','c':'Odpowiedź ce.','ok0':'Dobrze!','ok1':'Świetnie!','ok2':'Brawo, to poprawna odpowiedź!','ok3':'Tak jest!','zle':'Niestety, to zła odpowiedź. Poprawna odpowiedź to:','czas':'Czas minął. Poprawna odpowiedź to:','szybki':'Dobrze! To najszybsza odpowiedź!','glos':'Cześć! Tak teraz brzmię.',
 'koniec':'Koniec quizu. Twój wynik to:','m0':'Wszystko dobrze! Mistrz bajek!','m1':'Super wynik!','m2':'Nieźle! Spróbuj jeszcze raz.','m3':'Następnym razem pójdzie lepiej!','remis':'Koniec quizu. Jest po równo!','ja':'Koniec quizu. Wygrana jest Twoja! Brawo!','ktos':'Koniec quizu. Mamy zwycięzcę!'}
J='zero jeden dwa trzy cztery pięć sześć siedem osiem dziewięć dziesięć jedenaście dwanaście trzynaście czternaście piętnaście szesnaście siedemnaście osiemnaście dziewiętnaście'.split();D='x x dwadzieścia trzydzieści czterdzieści pięćdziesiąt sześćdziesiąt siedemdziesiąt osiemdziesiąt dziewięćdziesiąt'.split()
licz=lambda n:J[n] if n<20 else 'sto' if n==100 else D[n//10]+(' '+J[n%10] if n%10 else '')
WSP.update({f'n{n}':licz(n).capitalize()+'.' for n in range(101)})
WSP.update({f'z{n}':'Na '+licz(n)+'.' for n in range(3,101)})
def zdanie(t,pyt):t=wym(t);return t if t[-1] in '?!.:' else t+'.'
plik=lambda t:W+hashlib.md5(t.encode()).hexdigest()[:12]
def obrob(x,sr):
    i=np.where(np.abs(x)>.012)[0];x=x[max(0,i[0]-int(.03*sr)):i[-1]+int(.09*sr)].astype(float);n=int(.02*sr);r=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same'));g=.15/np.sqrt((x[r>.02]**2).mean());y=x*g;y=np.where(np.abs(y)>.7,np.sign(y)*(.7+.25*np.tanh((np.abs(y)-.7)/.25)),y);k=int(.012*sr);y[:k]*=np.linspace(0,1,k);y[-k*2:]*=np.linspace(1,0,k*2);return y
ORY={} # jak słowo jest napisane w pytaniu: rozpoznawanie mowy często pisze obce imiona po angielsku i to też jest dobrze
def teksty():
    o=[]
    for r in Q:
        for a in r:z=zdanie(a,0);ORY[z]=a;o.append(z)
    for n in range(101):ORY.setdefault(WSP[f'n{n}'],str(n));ORY.setdefault(WSP.get(f'z{n}',''),f'na {n}')
    return list(dict.fromkeys(o+list(WSP.values())))
ocen=lambda t,h:max(zgod(t,h),zgod(ORY.get(t,t),h))
def po_pauzie(x,sr): # jedno słowo brzmi wyraźniej w zdaniu, więc nagrywamy „To jest, Bruno” i bierzemy to, co po pauzie
    n=int(.01*sr);e=np.sqrt(np.convolve(x.astype(float)**2,np.ones(n)/n,'same'))[::n];c=e<.012;k=np.where(~c)[0];a,b=k[0],k[-1];naj=(0,0);i=a
    while i<b:
        if c[i]:
            j=i
            while c[j]:j+=1
            naj=max(naj,(j-i,j));i=j
        else:i+=1
    return x[max(0,(naj[1]-4)*n):] if naj[0]>=7 else None
DL=[('',1.08,.45),('',1.18,.3),('',1.0,.6),('',1.26,.45),('',1.12,.66),('',1.3,.2)]
KR=[('To jest, ',1.1,.4),('Odpowiedź, ',1.18,.3),('To jest, ',1.2,.3),('Odpowiedź, ',1.08,.45),('No więc tak. ',1.15,.4),('To jest, ',1.3,.5),('Odpowiedź, ',1.3,.2),('',1.18,.3),('To jest, ',1.12,.66)]
if __name__=='__main__':
    v=silnik('gosia');T=teksty();T=T[::-1] if 'od_konca' in sys.argv else T;t0=time.time();print(len(T),'kawałków',flush=True)
    for j,t in enumerate(T):
        p=plik(t)
        if os.path.exists(p+'.wav'):continue
        naj=None;kr=len(t.split())<=4 and t not in list(WSP.values())[:19]
        for nos,w,ns in(KR if kr else DL):
            x,sr=mow(v,nos+t,w,ns,.6)
            if nos:x=po_pauzie(x,sr)
            if x is None:continue
            y=obrob(x,sr);h=slysz(y,sr);z=ocen(t,h)
            if naj is None or z>naj[0]:naj=(z,y,h)
            if z>=.9 or h.strip(' .!')==ORY.get(t):break
        z,y,h=naj;sf.write(p+'.wav',y,sr);json.dump([round(z,2),t,h,len(y)/sr],open(p+'.json','w'),ensure_ascii=False)
        if j%40==0 or z<.7:print(j,round(z,2),round(len(y)/sr,1),t,'|',h,'|',round(time.time()-t0),'s',flush=True)
    print('GOTOWE',flush=True)
