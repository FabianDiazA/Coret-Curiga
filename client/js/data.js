
const DURATION=60;
// [kalimat crew, kalimat impostor]
const PAIRS=`Ninja makan pizza|Ninja makan burger
Kucing naik motor|Kucing naik sepeda
Nenek main gitar|Nenek main biola
Dosen tidur di meja|Dosen tidur di sofa
Ayam main drum|Ayam main rebana
Robot mandi di sungai|Robot mandi di bak
Gajah pakai sepatu roda|Gajah naik skateboard
Pocong lomba lari|Pocong lomba karung
Bapak baca koran|Bapak baca buku
Monyet jualan bakso|Monyet jualan es cendol
Alien beli gorengan|Alien beli donat
Sapi terbang pakai payung|Sapi terbang pakai balon
Bebek nyetir angkot|Bebek nyetir bus
Hantu takut kecoa|Hantu takut tikus
Beruang minum es teh|Beruang minum boba
Maling dikejar anjing|Maling dikejar angsa
Katak nonton televisi|Katak main laptop
Buaya sikat gigi|Buaya sisiran
Astronot mancing di bulan|Astronot berkemah di bulan
Penguin jemur baju|Penguin jemur handuk
Pisang kabur dari blender|Pisang kabur dari panci
Semut angkat gula|Semut angkat biskuit
Raja antre toilet|Raja antre ATM
Koki goreng telur|Koki goreng ikan
Kucing tidur di kardus|Kucing tidur di ember
Badut pegang balon|Badut pegang lolipop
Singa potong rambut|Singa keramas
Tengkorak joget|Tengkorak senam angkat tangan
Dokter suntik boneka|Dokter suntik semangka
Kura-kura pakai helm|Kura-kura pakai topi
Jerapah pakai syal|Jerapah pakai dasi
Bajak laut cari harta|Bajak laut kubur harta
Superhero cuci piring|Superhero cuci baju
Pak RT main layangan|Pak RT pegang balon
Putri duyung main HP|Putri duyung pegang kamera
Nelayan dapat sepatu|Nelayan dapat ban
Gurita main drum|Gurita main piano
Kelinci makan wortel|Kelinci makan jagung
Anak kecil makan es krim|Anak kecil makan gulali
Koboi naik kuda|Koboi naik unta
Tukang ojek kehujanan|Tukang ojek kepanasan
Bayi angkat barbel|Bayi angkat galon
Kucing dalam akuarium|Kucing dalam sangkar
Matahari pakai kacamata|Matahari pakai topi
Gunung meletus|Gunung bersalju
Roket ke bulan|Roket ke planet bercincin
Rumah di atas pohon|Rumah di atas batu
Mobil mogok di jalan|Mobil bannya kempes
Sinterklas jatuh di cerobong|Sinterklas nyangkut di jendela
Dinosaurus main bola|Dinosaurus main basket
Lebah jualan madu|Lebah jualan susu
Vampir minum jus tomat|Vampir minum kopi
Pelukis melukis apel|Pelukis melukis semangka
Penjaga gawang tidur|Penjaga gawang makan pisang
Kucing nyuri ikan|Kucing nyuri sosis
Jamur pakai payung|Jamur pakai jas hujan
Hiu gigit papan selancar|Hiu gigit perahu
Robot siram bunga|Robot siram cabai
Pocong naik ojek|Pocong naik becak
Kakek menyiram kebun|Kakek menyapu kebun
Manusia salju di pantai|Manusia salju di gurun
Ulat makan daun|Ulat makan apel
Penyanyi pegang mikrofon|Penyanyi pegang toa
Koki lempar adonan pizza|Koki lempar telur dadar
Polisi atur lalu lintas|Polisi tiup peluit
Ayam duduk di telur|Ayam duduk di koin
Pilot tarik koper|Pilot bawa nampan
Tukang cukur ketiduran|Tukang cukur melamun
Burung bikin sarang|Burung kasih makan anaknya
Anak sekolah bawa tas besar|Anak sekolah bawa kardus besar
Sepatu makan kaos kaki|Sepatu makan baju
Gajah mandi pakai gayung|Gajah mandi pakai shower
Tupai simpan kacang|Tupai simpan telur
Pemadam siram api|Pemadam siram pohon
UFO angkat sapi|UFO angkat mobil`.split('\n').map(l=>l.split('|'));
if(typeof module!=='undefined')module.exports={PAIRS,DURATION};
