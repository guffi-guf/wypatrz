"""Nagrania do „Drugiej połówki” (gosia): zdania z MOWA niżej do site/audio/lustro/<nazwa>.mp3, sprawdzone rozpoznawaniem mowy. Nazwy obrazków czyta nagranie z Kalamburów."""
import os,sys,re
qq_=open('/home/claude/wypatrz/narzedzia/kalambury/nagraj_kal.py').read();a_=qq_.index('OK=');b_=qq_.index('# ciche początki');exec(compile(qq_[:a_],'a','exec'))
OK='/home/claude/wypatrz/site/audio/lustro/';os.makedirs(OK,exist_ok=True)
T={};Zd={'wybierz':'Wybierz obrazek!','start':'Dorysuj drugą połówkę!','lewa':'Teraz dorysuj lewą połówkę!','jak':'Druga strona ma być taka sama. Jak w lustrze!','nic':'Narysuj coś palcem na pustej połówce.','brak':'Brakuje jeszcze kawałka. Popatrz, gdzie miga.','g3':'Brawo! Jak w lustrze!','g2':'Pięknie! Bardzo podobne!','g1':'Ładnie! Następnym razem będzie jeszcze lepiej.','koniec':'Hurra! Wszystkie obrazki gotowe!'}
exec(compile(qq_[b_:],'b','exec'))
