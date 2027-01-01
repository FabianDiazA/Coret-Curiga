
const DURATION=60;
// [kalimat crew, kalimat impostor]
const PAIRS=`Ninja makan pizza|Samurai makan martabak
Kucing naik motor|Anjing naik sepeda
Nenek main gitar|Kakek main biola
Dosen tidur di meja|Guru tidur di kasur
Ayam main drum|Bebek main rebana
Robot mandi di sungai|Alien mandi di bak
Gajah pakai sepatu roda|Badak main skateboard
Pocong lomba lari|Mumi lompat karung
Ikan baca koran|Cumi baca buku
Monyet jualan bakso|Gorila jualan cilok
Alien beli gorengan|Robot beli donat
Sapi terbang pakai payung|Kambing terbang pakai balon
Bebek nyetir angkot|Ayam nyetir bus
Hantu takut kecoa|Vampir takut tikus
Beruang minum es teh|Panda minum boba
Mahasiswa dikejar deadline|Maling dikejar anjing
Katak nonton televisi|Kodok main laptop
Buaya sikat gigi|Hiu pakai sisir
Astronot mancing di bulan|Penyelam mancing di kapal
Penguin jemur baju|Burung hantu jemur handuk
Pisang kabur dari blender|Wortel kabur dari panci
Tikus angkat galon|Semut angkat gula
Raja antre toilet|Ratu antre ATM
Koki gosong masak telur|Tukang sate kebakaran
Kucing tidur di kardus|Anjing tidur di ember
Badut pegang balon|Penyihir pegang lentera
Singa potong rambut|Serigala keramas
Zombie joget TikTok|Tengkorak senam pagi
Dokter suntik boneka|Montir obeng robot
Kura-kura pakai helm|Siput pakai topi
Jerapah pakai syal|Unta pakai dasi
Bajak laut cari harta|Penjelajah gali fosil
Superhero cuci piring|Ninja cuci baju
Pak RT main layangan|Pak Satpam terbangin drone
Putri duyung main HP|Peri pegang kamera
Nelayan dapat sepatu|Pemancing dapat ban
Gurita main drum|Laba-laba main piano
Kelinci makan wortel|Hamster makan jagung
Anak kecil makan es krim|Kakek makan gulali
Koboi naik kuda|Pangeran naik unta
Tukang ojek kehujanan|Kurir kepanasan
Bayi angkat barbel|Nenek angkat beras
Kucing dalam akuarium|Ikan dalam sangkar
Matahari pakai kacamata|Bulan pakai piyama
Gunung meletus|Kue ulang tahun meledak
Roket ke bulan|Balon udara ke awan
Rumah di atas pohon|Tenda di atas gunung
Mobil mogok di jalan|Perahu bocor di danau
Sinterklas jatuh di cerobong|Maling nyangkut di jendela
Dinosaurus main bola|Naga main basket
Lebah jualan madu|Sapi jualan susu
Vampir minum jus tomat|Drakula minum sirup
Pelukis melukis apel|Pemahat mengukir semangka
Penjaga gawang tidur|Wasit makan pisang
Kucing nyuri ikan|Monyet nyuri pisang
Jamur pakai payung|Kaktus pakai jas hujan
Hiu gigit selancar|Paus telan perahu
Robot siram bunga|Petani siram cabai
Pocong naik ojek|Kuntilanak naik becak
Kakek berkebun|Nenek menjahit
Manusia salju kepanasan|Es krim meleleh di pantai
Ulat makan daun|Belalang makan rumput
Penyanyi pegang mikrofon|Komentator pegang toa
Koki lempar adonan|Juggler lempar bola
Polisi atur lalu lintas|Kondektur tiup peluit
Ayam bertelur emas|Angsa duduk di koin
Pilot bawa koper|Pramugari bawa nampan
Tukang cukur ketiduran|Tukang pijat melamun
Burung bikin sarang|Berang-berang bikin bendungan
Anak sekolah bawa tas besar|Pendaki bawa ransel
Sepatu makan kaos kaki|Koper makan baju
Gajah mandi pakai gayung|Kuda nil mandi busa
Tupai simpan kacang|Musang simpan telur
Pemadam siram api|Tukang kebun siram pohon
UFO angkat sapi|Helikopter angkat mobil`.split('\n').map(l=>l.split('|'));
if(typeof module!=='undefined')module.exports={PAIRS,DURATION};
