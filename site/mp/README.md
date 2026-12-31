MediaPipe Tasks Vision **0.10.21** (Apache-2.0, plik LICENSE) i model Pose Landmarker „lite” – rozpoznawanie sylwetki w grze Balonowy wyścig.

Nie podmieniać na wersje 1.x: ich `vision_bundle.mjs` co minutę wysyła dane o użyciu do `odml.pa.googleapis.com`, a ta gra jest dla dzieci i nic z telefonu nie może wychodzić. Test `balkam.py` sprawdza, że podczas gry nie ma żadnych połączeń poza naszym serwerem.
