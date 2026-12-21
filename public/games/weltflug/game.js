/* Flug über die Welt – alle 193 Länder der Vereinten Nationen, ihre Flaggen, Hauptstädte und
   Sehenswürdigkeiten, dazu 10 berühmte Bauwerke (bauwerke.js). Die Karte geht links und rechts weiter.
   Spielablauf, Flugzeug, Fragen, Start und Ende: gemeinsame Flug-Engine ../shared/flug/flug.js.
   Hier: Länderdaten, Grenzen (Natural Earth) und der Bau der Weltkarte. */
import { startKit } from '../shared/kit/kit.js';
import { createFlug, shuffle, popOpts } from '../shared/flug/flug.js';
import { createBauwerke } from './bauwerke.js';
import { GEO } from '../shared/welt/geo.js';

const THREE = window.THREE;

/* ---------- Grunddaten ---------- */
/* Karte: Längengrad -180…180, Breitengrad -60…84. Links und rechts geht die Welt nahtlos weiter. */
var LATN=84,LATS=-60,LATC=12,KX=1.3,KY=1.6;
var MW=360*KX, MH=(LATN-LATS)*KY;
function wx(lon){return lon*KX;}
function wz(lat){return -(lat-LATC)*KY;}
var FLAGS='../shared/vendor/flag-icons-7.9.0/4x3/';
var CONT=['Europa','Asien','Afrika','Nordamerika','Südamerika','Ozeanien'];

/* Die 193 Mitgliedsstaaten der Vereinten Nationen:
   [id,Name,Dativ,Hauptstadt,capLon,capLat,labLon,labLat,labSize,Sehenswürdigkeit,Einwohner,Kontinent,Kurzname,(pinLon,pinLat)] */
var DATA=[
['PT','Portugal','Portugal','Lissabon',-9.14,38.72,-7.7,40.7,0.59,'Torre de Belém',10400000,0,''],
['ES','Spanien','Spanien','Madrid',-3.7,40.42,-3.7,39.5,1.21,'Prado-Museum',48500000,0,''],
['FR','Frankreich','Frankreich','Paris',2.35,48.86,2.4,47,1.31,'Eiffelturm',68000000,0,''],
['IT','Italien','Italien','Rom',12.5,41.9,10.6,45.3,0.74,'Kolosseum',59000000,0,''],
['DE','Deutschland','Deutschland','Berlin',13.4,52.52,9.7,51.3,1.12,'Brandenburger Tor',84000000,0,''],
['AT','Österreich','Österreich','Wien',16.37,48.21,14.4,47.6,0.69,'Schloss Schönbrunn',9100000,0,''],
['CH','Schweiz','der Schweiz','Bern',7.45,46.95,8.7,47,0.55,'Zytglogge-Turm',8900000,0,''],
['NL','Niederlande','den Niederlanden','Amsterdam',4.9,52.37,6.1,52.8,0.54,'Anne-Frank-Haus',17900000,0,''],
['BE','Belgien','Belgien','Brüssel',4.35,50.85,5.5,50.4,0.5,'Atomium',11800000,0,''],
['GB','Vereinigtes Königreich','dem Vereinigten Königreich','London',-0.13,51.51,-1.5,52.7,0.77,'Tower Bridge',68500000,0,'Ver. Königreich'],
['IE','Irland','Irland','Dublin',-6.26,53.35,-7.8,53.1,0.69,'Dublin Castle',5300000,0,''],
['DK','Dänemark','Dänemark','Kopenhagen',12.57,55.68,9.1,56.1,0.57,'Kleine Meerjungfrau',5900000,0,''],
['NO','Norwegen','Norwegen','Oslo',10.75,59.91,9.3,60.9,0.97,'Holmenkollen-Sprungschanze',5500000,0,''],
['SE','Schweden','Schweden','Stockholm',18.07,59.33,18.4,65.6,1.05,'Vasa-Museum',10500000,0,''],
['FI','Finnland','Finnland','Helsinki',24.94,60.17,27,63.1,1.11,'Dom von Helsinki',5600000,0,''],
['IS','Island','Island','Reykjavik',-21.9,64.15,-18.9,64.6,0.74,'Hallgrímskirkja',390000,0,''],
['PL','Polen','Polen','Warschau',21.01,52.23,19.7,52.1,1.09,'Kulturpalast',36600000,0,''],
['CZ','Tschechien','Tschechien','Prag',14.42,50.08,15.7,49.7,0.61,'Karlsbrücke',10900000,0,''],
['SK','Slowakei','der Slowakei','Bratislava',17.11,48.15,18.9,48.7,0.57,'Burg Bratislava',5400000,0,''],
['HU','Ungarn','Ungarn','Budapest',19.04,47.5,20.2,47.2,0.68,'Parlamentsgebäude an der Donau',9600000,0,''],
['SI','Slowenien','Slowenien','Ljubljana',14.51,46.05,14.51,46.49,0.36,'Drachenbrücke',2100000,0,''],
['HR','Kroatien','Kroatien','Zagreb',15.98,45.81,17.4,45.5,0.48,'Kathedrale von Zagreb',3850000,0,''],
['BA','Bosnien und Herzegowina','Bosnien und Herzegowina','Sarajevo',18.41,43.86,17.2,44.4,0.59,'Baščaršija-Basar',3200000,0,'Bosnien-Herz.'],
['RS','Serbien','Serbien','Belgrad',20.46,44.82,21.4,43.9,0.63,'Festung Kalemegdan',6600000,0,''],
['ME','Montenegro','Montenegro','Podgorica',19.26,42.44,19.26,42.88,0.36,'Millennium-Brücke',620000,0,''],
['AL','Albanien','Albanien','Tirana',19.82,41.33,20.2,40.3,0.47,'Skanderbeg-Platz',2400000,0,''],
['MK','Nordmazedonien','Nordmazedonien','Skopje',21.43,42,22.6,41.6,0.46,'Steinerne Brücke',1800000,0,''],
['BG','Bulgarien','Bulgarien','Sofia',23.32,42.7,24.9,42.6,0.72,'Alexander-Newski-Kathedrale',6400000,0,''],
['RO','Rumänien','Rumänien','Bukarest',26.1,44.43,25,45.7,0.99,'Parlamentspalast',19000000,0,''],
['GR','Griechenland','Griechenland','Athen',23.73,37.98,21.7,39.7,0.62,'Akropolis',10400000,0,''],
['UA','Ukraine','der Ukraine','Kiew',30.52,50.45,32.6,49.2,1.15,'Sophienkathedrale',35000000,0,''],
['BY','Belarus','Belarus','Minsk',27.56,53.9,28.7,53.6,0.99,'Nationalbibliothek in Diamantform',9200000,0,''],
['LT','Litauen','Litauen','Vilnius',25.28,54.69,24.1,55.1,0.7,'Gediminas-Turm',2900000,0,''],
['LV','Lettland','Lettland','Riga',24.1,56.95,26.6,56.7,0.64,'Schwarzhäupterhaus',1900000,0,''],
['EE','Estland','Estland','Tallinn',24.75,59.44,26.2,58.7,0.64,'Burg Toompea',1400000,0,''],
['RU','Russland','Russland','Moskau',37.62,55.75,95.2,63.5,1.4,'Basilius-Kathedrale',144000000,0,''],
['LU','Luxemburg','Luxemburg','Luxemburg',6.13,49.61,6.13,50.05,0.36,'Adolphe-Brücke',660000,0,''],
['MD','Moldau','Moldau','Chișinău',28.86,47.01,27.9,47.8,0.5,'Triumphbogen',2400000,0,''],
['MT','Malta','Malta','Valletta',14.51,35.9,14.51,36.34,0.36,'St.-Johannes-Kathedrale',540000,0,''],
['CY','Zypern','Zypern','Nikosia',33.38,35.17,33.38,35.61,0.36,'Venezianische Stadtmauer',920000,0,''],
['LI','Liechtenstein','Liechtenstein','Vaduz',9.52,47.14,9.52,47.58,0.36,'Schloss Vaduz',40000,0,''],
['MC','Monaco','Monaco','Monaco',7.42,43.74,7.42,44.18,0.36,'Casino von Monte-Carlo',39000,0,''],
['SM','San Marino','San Marino','San Marino',12.45,43.94,12.45,44.38,0.36,'Guaita-Turm',34000,0,''],
['AD','Andorra','Andorra','Andorra la Vella',1.52,42.51,1.52,42.95,0.36,'Casa de la Vall',80000,0,''],
['TR','Türkei','der Türkei','Ankara',32.85,39.93,33.9,39.3,1.18,'Atatürk-Mausoleum',85000000,1,''],
['AF','Afghanistan','Afghanistan','Kabul',69.17,34.53,66.5,34.2,1.22,'Gärten von Babur',41000000,1,''],
['AM','Armenien','Armenien','Jerewan',44.51,40.18,44.51,40.62,0.36,'Große Kaskaden-Treppe',3000000,1,''],
['AZ','Aserbaidschan','Aserbaidschan','Baku',49.87,40.41,47.1,40.3,0.64,'Flammentürme',10200000,1,''],
['BH','Bahrain','Bahrain','Manama',50.58,26.23,50.58,26.67,0.36,'Al-Fatih-Moschee',1500000,1,''],
['BD','Bangladesch','Bangladesch','Dhaka',90.41,23.81,89.6,24.6,0.59,'Lalbagh-Fort',173000000,1,''],
['BT','Bhutan','Bhutan','Thimphu',89.64,27.47,91,27.3,0.54,'Buddha-Dordenma-Statue',790000,1,''],
['BN','Brunei','Brunei','Bandar Seri Begawan',114.94,4.89,114.94,5.33,0.36,'Omar-Ali-Saifuddin-Moschee',450000,1,''],
['CN','China','China','Peking',116.4,39.9,107.6,33.2,1.4,'Verbotene Stadt',1410000000,1,''],
['GE','Georgien','Georgien','Tiflis',44.79,41.72,42.6,42.3,0.6,'Festung Nariqala',3700000,1,''],
['IN','Indien','Indien','Neu-Delhi',77.21,28.61,79.5,22.6,1.4,'India Gate',1430000000,1,''],
['ID','Indonesien','Indonesien','Jakarta',106.85,-6.21,113.9,-0.8,1.03,'Nationaldenkmal Monas',278000000,1,''],
['IQ','Irak','dem Irak','Bagdad',44.37,33.31,43.1,33,1.02,'Al-Schahid-Denkmal',45000000,1,''],
['IR','Iran','dem Iran','Teheran',51.39,35.69,55.2,32,1.4,'Azadi-Turm',89000000,1,''],
['IL','Israel','Israel','Jerusalem',35.21,31.77,35.21,32.21,0.36,'Klagemauer',9800000,1,''],
['JP','Japan','Japan','Tokio',139.69,35.69,142.7,43.5,0.69,'Sensō-ji-Tempel',124000000,1,''],
['YE','Jemen','dem Jemen','Sanaa',44.21,15.35,45.6,15.3,0.98,'Stadttor Bab al-Yaman',34000000,1,''],
['JO','Jordanien','Jordanien','Amman',35.93,31.95,36.4,30.7,0.64,'Römisches Theater',11300000,1,''],
['KH','Kambodscha','Kambodscha','Phnom Penh',104.92,11.56,104.5,12.8,0.83,'Silberpagode',17000000,1,''],
['KZ','Kasachstan','Kasachstan','Astana',71.43,51.13,69.2,48.4,1.4,'Bajterek-Turm',20000000,1,''],
['QA','Katar','Katar','Doha',51.53,25.29,51.53,25.73,0.36,'Museum für Islamische Kunst',2700000,1,''],
['KG','Kirgisistan','Kirgisistan','Bischkek',74.59,42.87,74.7,41.7,0.76,'Ala-Too-Platz',7000000,1,''],
['KW','Kuwait','Kuwait','Kuwait-Stadt',47.98,29.37,47.98,29.81,0.36,'Kuwait-Türme',4300000,1,''],
['LA','Laos','Laos','Vientiane',102.63,17.97,102.6,19.9,0.71,'Goldener Stupa Pha That Luang',7600000,1,''],
['LB','Libanon','dem Libanon','Beirut',35.5,33.89,35.5,34.33,0.36,'Taubenfelsen',5400000,1,''],
['MY','Malaysia','Malaysia','Kuala Lumpur',101.69,3.14,102.1,4.4,0.72,'Petronas Towers',34000000,1,''],
['MV','Malediven','den Malediven','Malé',73.51,4.17,73.51,4.61,0.36,'Alte Freitagsmoschee aus Korallenstein',520000,1,''],
['MN','Mongolei','der Mongolei','Ulaanbaatar',106.92,47.92,104.7,46,1.4,'Süchbaatar-Platz',3500000,1,''],
['MM','Myanmar','Myanmar','Naypyidaw',96.13,19.75,96.2,21.8,1.12,'Uppatasanti-Pagode',54000000,1,''],
['NP','Nepal','Nepal','Kathmandu',85.32,27.71,82.1,28.9,0.67,'Stupa von Bodnath',30000000,1,''],
['KP','Nordkorea','Nordkorea','Pjöngjang',125.75,39.03,126.5,40.1,0.65,'Chuch’e-Turm',26000000,1,''],
['OM','Oman','Oman','Maskat',58.39,23.59,57.4,22.2,0.83,'Sultan-Qabus-Moschee',5000000,1,''],
['PK','Pakistan','Pakistan','Islamabad',73.05,33.69,67.1,27.9,1.03,'Faisal-Moschee',240000000,1,''],
['PH','Philippinen','den Philippinen','Manila',120.98,14.6,121.3,16.8,0.61,'Altstadt Intramuros',115000000,1,''],
['SA','Saudi-Arabien','Saudi-Arabien','Riad',46.72,24.69,45.1,22.9,1.4,'Hochhaus Kingdom Centre',35000000,1,''],
['SG','Singapur','Singapur','Singapur',103.85,1.29,103.85,1.73,0.36,'Merlion-Statue',5900000,1,''],
['LK','Sri Lanka','Sri Lanka','Sri Jayewardenepura Kotte',79.89,6.89,80.7,7.8,0.59,'Parlament im Diyawanna-See',22000000,1,''],
['KR','Südkorea','Südkorea','Seoul',126.98,37.57,128.1,36.1,0.71,'Gyeongbokgung-Palast',51700000,1,''],
['SY','Syrien','Syrien','Damaskus',36.29,33.51,38.3,35.1,0.88,'Umayyaden-Moschee',23000000,1,''],
['TJ','Tadschikistan','Tadschikistan','Duschanbe',68.78,38.56,72.7,38.3,0.66,'Ismoil-Somoni-Denkmal',10300000,1,''],
['TH','Thailand','Thailand','Bangkok',100.5,13.75,101.1,15.5,0.99,'Tempel Wat Arun',70000000,1,''],
['TL','Timor-Leste','Timor-Leste','Dili',125.57,-8.56,125.57,-8.12,0.36,'Cristo-Rei-Statue',1400000,1,''],
['TM','Turkmenistan','Turkmenistan','Aschgabat',58.38,37.95,59.2,39.6,0.97,'Neutralitätsbogen',7000000,1,''],
['UZ','Usbekistan','Usbekistan','Taschkent',69.24,41.3,64.1,41.4,0.9,'Chorsu-Basar',36000000,1,''],
['AE','Vereinigte Arabische Emirate','den Vereinigten Arabischen Emiraten','Abu Dhabi',54.37,24.47,54.4,23.4,0.57,'Scheich-Zayid-Moschee',10000000,1,'Ver. Arab. Emirate'],
['VN','Vietnam','Vietnam','Hanoi',105.85,21.03,104.8,21.7,0.65,'Ho-Chi-Minh-Mausoleum',100000000,1,''],
['EG','Ägypten','Ägypten','Kairo',31.24,30.04,29.4,25.7,1.4,'Zitadelle von Saladin',112000000,2,''],
['DZ','Algerien','Algerien','Algier',3.06,36.75,2.8,27.5,1.4,'Altstadt Kasbah',46000000,2,''],
['AO','Angola','Angola','Luanda',13.23,-8.84,17.6,-13.6,1.4,'Festung São Miguel',36000000,2,''],
['GQ','Äquatorialguinea','Äquatorialguinea','Malabo',8.78,3.75,10.4,1.6,0.54,'Kathedrale Santa Isabel',1700000,2,''],
['ET','Äthiopien','Äthiopien','Addis Abeba',38.75,9.02,39.2,7.9,1.4,'Nationalmuseum mit dem Skelett „Lucy“',127000000,2,''],
['BJ','Benin','Benin','Porto-Novo',2.62,6.5,2.4,10.5,0.68,'Königspalast Honmè',13700000,2,''],
['BW','Botsuana','Botsuana','Gaborone',25.91,-24.65,24.4,-21.8,1.21,'Drei-Häuptlinge-Denkmal',2500000,2,''],
['BF','Burkina Faso','Burkina Faso','Ouagadougou',-1.52,12.37,-0.9,13.4,0.76,'Denkmal der Nationalhelden',23000000,2,''],
['BI','Burundi','Burundi','Gitega',29.92,-3.43,29.92,-2.99,0.36,'Trommel-Heiligtum von Gishora',13200000,2,''],
['DJ','Dschibuti','Dschibuti','Dschibuti',43.15,11.59,43.15,12.03,0.36,'Hamoudi-Moschee',1100000,2,''],
['CI','Elfenbeinküste','der Elfenbeinküste','Yamoussoukro',-5.28,6.82,-5.4,7.9,0.98,'Basilika Notre-Dame de la Paix',30000000,2,''],
['ER','Eritrea','Eritrea','Asmara',38.93,15.33,38.1,16.3,0.64,'Tankstelle in Flugzeugform',3500000,2,''],
['SZ','Eswatini','Eswatini','Mbabane',31.13,-26.32,31.13,-25.88,0.36,'Sibebe-Felsen',1200000,2,''],
['GA','Gabun','Gabun','Libreville',9.45,0.39,11.8,-0.5,0.84,'Kirche Saint-Michel mit geschnitzten Säulen',2400000,2,''],
['GM','Gambia','Gambia','Banjul',-16.58,13.45,-16.58,13.89,0.36,'Torbogen Arch 22',2700000,2,''],
['GH','Ghana','Ghana','Accra',-0.19,5.6,-1.3,6.9,0.82,'Black-Star-Tor',34000000,2,''],
['GN','Guinea','Guinea','Conakry',-13.7,9.51,-12.4,11.2,0.74,'Nationalmuseum Sandervalia',14000000,2,''],
['GW','Guinea-Bissau','Guinea-Bissau','Bissau',-15.6,11.86,-14.4,12.3,0.48,'Festung São José da Amura',2100000,2,''],
['CM','Kamerun','Kamerun','Yaoundé',11.52,3.87,12.4,4.8,0.95,'Wiedervereinigungs-Denkmal',28000000,2,''],
['CV','Kap Verde','Kap Verde','Praia',-23.51,14.93,-23.51,15.37,0.36,'Leuchtturm Dona Maria Pia',500000,2,''],
['KE','Kenia','Kenia','Nairobi',36.82,-1.29,37.7,0.1,1.19,'Giraffen-Zentrum',55000000,2,''],
['KM','Komoren','den Komoren','Moroni',43.26,-11.7,43.26,-11.26,0.36,'Alte Freitagsmoschee am Hafen',850000,2,''],
['CG','Republik Kongo','der Republik Kongo','Brazzaville',15.28,-4.27,16.1,0.3,0.8,'Basilika Sainte-Anne',6100000,2,'Rep. Kongo',15.12,-4.01],
['CD','Demokratische Republik Kongo','der Demokratischen Republik Kongo','Kinshasa',15.31,-4.32,23.3,-1.5,1.4,'Bonobo-Schutzstation Lola ya Bonobo',105000000,2,'DR Kongo',15.47,-4.58],
['LS','Lesotho','Lesotho','Maseru',27.48,-29.31,28.8,-29.3,0.5,'Haus in Form eines Basotho-Hutes',2300000,2,''],
['LR','Liberia','Liberia','Monrovia',-10.8,6.3,-9.6,6.6,0.6,'Insel Providence Island',5400000,2,''],
['LY','Libyen','Libyen','Tripolis',13.19,32.89,19.9,26.3,1.4,'Rote Burg',7000000,2,''],
['MG','Madagaskar','Madagaskar','Antananarivo',47.52,-18.91,46.7,-18.1,1.03,'Königinnenpalast Rova',30000000,2,''],
['MW','Malawi','Malawi','Lilongwe',33.78,-13.97,34,-11.3,0.53,'Kamuzu-Banda-Mausoleum',21000000,2,''],
['ML','Mali','Mali','Bamako',-8,12.64,-1.7,18.4,1.4,'Afrika-Turm',23000000,2,''],
['MA','Marokko','Marokko','Rabat',-6.84,34.02,-6.8,31.9,0.95,'Hassan-Turm',38000000,2,''],
['MR','Mauretanien','Mauretanien','Nouakchott',-15.98,18.08,-10.3,18.9,1.4,'Fischerhafen mit bunten Booten',5000000,2,''],
['MU','Mauritius','Mauritius','Port Louis',57.5,-20.16,57.5,-19.72,0.36,'Fort Adelaide',1300000,2,''],
['MZ','Mosambik','Mosambik','Maputo',32.58,-25.97,38.2,-14.1,0.99,'Eisenhaus Casa de Ferro',34000000,2,''],
['NA','Namibia','Namibia','Windhoek',17.08,-22.56,17,-20.3,1.26,'Christuskirche',3000000,2,''],
['NE','Niger','Niger','Niamey',2.11,13.51,9.8,17.3,1.4,'Kennedy-Brücke',26000000,2,''],
['NG','Nigeria','Nigeria','Abuja',7.49,9.06,8.3,9.9,1.33,'Aso-Felsen',225000000,2,''],
['RW','Ruanda','Ruanda','Kigali',30.06,-1.95,30.06,-1.51,0.36,'Kongresszentrum mit Leuchtkuppel',14000000,2,''],
['ZM','Sambia','Sambia','Lusaka',28.28,-15.42,26.2,-14.8,1.17,'Statue mit zerbrochenen Ketten',20000000,2,''],
['ST','São Tomé und Príncipe','São Tomé und Príncipe','São Tomé',6.73,0.34,6.73,0.78,0.36,'Festung São Sebastião',230000,2,''],
['SN','Senegal','dem Senegal','Dakar',-17.45,14.69,-15.1,15.2,0.78,'Denkmal der afrikanischen Wiedergeburt',18000000,2,''],
['SC','Seychellen','den Seychellen','Victoria',55.45,-4.62,55.45,-4.18,0.36,'Silberner Uhrturm',120000,2,''],
['SL','Sierra Leone','Sierra Leone','Freetown',-13.23,8.48,-11.8,8.7,0.66,'Schimpansen-Schutzstation Tacugama',8500000,2,''],
['ZW','Simbabwe','Simbabwe','Harare',31.05,-17.83,29.8,-18.8,1.1,'Balancierende Felsen',16500000,2,''],
['SO','Somalia','Somalia','Mogadischu',45.34,2.04,48.8,9.7,0.86,'Lido-Strand',18000000,2,''],
['ZA','Südafrika','Südafrika','Pretoria',28.19,-25.75,23.3,-30.6,1.38,'Union Buildings',63000000,2,''],
['SD','Sudan','dem Sudan','Khartum',32.53,15.59,30.2,16.9,1.4,'Treffpunkt von Blauem und Weißem Nil',50000000,2,''],
['SS','Südsudan','dem Südsudan','Juba',31.58,4.85,30,7.1,1.13,'John-Garang-Mausoleum',11000000,2,''],
['TZ','Tansania','Tansania','Dodoma',35.74,-6.17,34.3,-5.8,1.4,'Gaddafi-Moschee',67000000,2,''],
['TG','Togo','Togo','Lomé',1.22,6.13,1.1,8.9,0.5,'Unabhängigkeitsdenkmal',9100000,2,''],
['TD','Tschad','dem Tschad','N’Djamena',15.04,12.11,19.6,17.7,1.4,'Platz der Nation',19000000,2,''],
['TN','Tunesien','Tunesien','Tunis',10.18,36.81,9.8,32.8,0.67,'Ez-Zitouna-Moschee',12000000,2,''],
['UG','Uganda','Uganda','Kampala',32.58,0.32,33.2,2,0.82,'Königsgräber von Kasubi',48000000,2,''],
['CF','Zentralafrikanische Republik','der Zentralafrikanischen Republik','Bangui',18.56,4.36,21.6,6.9,1.1,'Boganda-Nationalmuseum',5500000,2,'Zentralafr. Rep.'],
['AG','Antigua und Barbuda','Antigua und Barbuda','Saint John’s',-61.85,17.12,-61.85,17.56,0.36,'Fort James',93000,3,''],
['BS','Bahamas','den Bahamas','Nassau',-77.34,25.05,-77.34,25.49,0.36,'Königinnentreppe',400000,3,''],
['BB','Barbados','Barbados','Bridgetown',-59.61,13.1,-59.61,13.54,0.36,'Chamberlain-Brücke',280000,3,''],
['BZ','Belize','Belize','Belmopan',-88.77,17.25,-88.77,17.69,0.36,'Parlament im Stil eines Maya-Tempels',410000,3,''],
['CR','Costa Rica','Costa Rica','San José',-84.09,9.93,-85.2,10.6,0.49,'Nationaltheater',5100000,3,''],
['DM','Dominica','Dominica','Roseau',-61.39,15.3,-61.39,15.74,0.36,'Kathedrale Unserer Lieben Frau vom guten Hafen',70000,3,''],
['DO','Dominikanische Republik','der Dominikanischen Republik','Santo Domingo',-69.93,18.47,-70.9,19.2,0.56,'Kolumbus-Palast Alcázar de Colón',11300000,3,'Dominik. Rep.'],
['SV','El Salvador','El Salvador','San Salvador',-89.19,13.69,-89.19,14.13,0.36,'Denkmal des Erlösers der Welt',6300000,3,''],
['GD','Grenada','Grenada','St. George’s',-61.75,12.05,-61.75,12.49,0.36,'Fort George',120000,3,''],
['GT','Guatemala','Guatemala','Guatemala-Stadt',-90.51,14.63,-90,17.1,0.57,'Nationalpalast der Kultur',18000000,3,''],
['HT','Haiti','Haiti','Port-au-Prince',-72.34,18.54,-72.34,18.98,0.36,'Eisenmarkt',11700000,3,''],
['HN','Honduras','Honduras','Tegucigalpa',-87.21,14.08,-86.3,14.9,0.64,'Christus-Statue auf dem Berg Picacho',10500000,3,''],
['JM','Jamaika','Jamaika','Kingston',-76.79,17.99,-76.79,18.43,0.36,'Bob-Marley-Museum',2800000,3,''],
['CA','Kanada','Kanada','Ottawa',-75.7,45.42,-117.3,58.5,1.4,'Parlamentshügel',40000000,3,''],
['CU','Kuba','Kuba','Havanna',-82.37,23.11,-76.2,20.5,0.52,'Uferstraße Malecón',10000000,3,''],
['MX','Mexiko','Mexiko','Mexiko-Stadt',-99.13,19.43,-101.9,24.1,1.4,'Platz Zócalo',130000000,3,''],
['NI','Nicaragua','Nicaragua','Managua',-86.25,12.13,-85.2,12.7,0.74,'Alte Kathedrale am Xolotlán-See',6900000,3,''],
['PA','Panama','Panama','Panama-Stadt',-79.52,8.98,-81.1,8.3,0.52,'Panamakanal',4500000,3,''],
['KN','St. Kitts und Nevis','St. Kitts und Nevis','Basseterre',-62.72,17.3,-62.72,17.74,0.36,'Uhrenplatz The Circus',48000,3,''],
['LC','St. Lucia','St. Lucia','Castries',-61,14.01,-61,14.45,0.36,'Derek-Walcott-Platz',180000,3,''],
['VC','St. Vincent und die Grenadinen','St. Vincent und den Grenadinen','Kingstown',-61.23,13.16,-61.23,13.6,0.36,'Fort Charlotte',100000,3,'St. Vincent'],
['TT','Trinidad und Tobago','Trinidad und Tobago','Port of Spain',-61.52,10.66,-61.52,11.1,0.36,'Park Queen’s Park Savannah',1400000,3,''],
['US','USA','den USA','Washington',-77.04,38.9,-97.4,39.3,1.4,'Weißes Haus',340000000,3,''],
['AR','Argentinien','Argentinien','Buenos Aires',-58.38,-34.6,-64.2,-32,1.4,'Obelisk',46000000,4,''],
['BO','Bolivien','Bolivien','Sucre',-65.26,-19.04,-64.6,-17,1.4,'Haus der Freiheit',12000000,4,''],
['BR','Brasilien','Brasilien','Brasília',-47.88,-15.79,-50.1,-11,1.4,'Platz der Drei Gewalten',212000000,4,''],
['CL','Chile','Chile','Santiago de Chile',-70.65,-33.45,-68.9,-23.6,0.68,'Hügel San Cristóbal',19000000,4,''],
['EC','Ecuador','Ecuador','Quito',-78.51,-0.22,-78.1,-1.2,0.9,'Äquator-Denkmal Mitad del Mundo',18000000,4,''],
['GY','Guyana','Guyana','Georgetown',-58.16,6.8,-58.8,5.7,0.72,'St.-Georgs-Kathedrale aus Holz',800000,4,''],
['CO','Kolumbien','Kolumbien','Bogotá',-74.07,4.61,-73,3.6,1.37,'Berg Monserrate',52000000,4,''],
['PY','Paraguay','Paraguay','Asunción',-57.63,-25.28,-60.1,-21.1,0.92,'Heldenpantheon',6200000,4,''],
['PE','Peru','Peru','Lima',-77.04,-12.05,-72.6,-13.3,1.24,'Plaza Mayor mit Kathedrale',34000000,4,''],
['SR','Suriname','Suriname','Paramaribo',-55.17,5.85,-56,4.3,0.78,'Fort Zeelandia',630000,4,''],
['UY','Uruguay','Uruguay','Montevideo',-56.17,-34.9,-55.9,-32.9,0.91,'Palacio Salvo',3400000,4,''],
['VE','Venezuela','Venezuela','Caracas',-66.9,10.49,-64.3,7.1,1.19,'Geburtshaus von Simón Bolívar',28000000,4,''],
['AU','Australien','Australien','Canberra',149.13,-35.28,132.3,-23.4,1.4,'Parlament mit Grasdach',27000000,5,''],
['FJ','Fidschi','Fidschi','Suva',178.44,-18.14,178.44,-17.7,0.36,'Thurston-Gärten',900000,5,''],
['KI','Kiribati','Kiribati','Süd-Tarawa',173,1.35,173,1.79,0.36,'Alte Kanonen von Betio',130000,5,''],
['MH','Marshallinseln','den Marshallinseln','Majuro',171.38,7.09,171.38,7.53,0.36,'Alele-Museum',42000,5,''],
['FM','Mikronesien','Mikronesien','Palikir',158.16,6.92,158.16,7.36,0.36,'Sokehs-Felsen',110000,5,''],
['NR','Nauru','Nauru','Yaren',166.92,-0.55,166.92,-0.11,0.36,'Moqua-Brunnen',12000,5,''],
['NZ','Neuseeland','Neuseeland','Wellington',174.78,-41.29,169.1,-45.3,0.76,'Parlament „Bienenkorb“',5200000,5,''],
['PW','Palau','Palau','Ngerulmud',134.62,7.5,134.62,7.94,0.36,'Kapitol von Palau',18000,5,''],
['PG','Papua-Neuguinea','Papua-Neuguinea','Port Moresby',147.18,-9.44,143.3,-5.7,0.97,'Parlament mit bunt bemaltem Giebel',10000000,5,''],
['SB','Salomonen','den Salomonen','Honiara',159.95,-9.43,159.95,-8.99,0.36,'Großer Zentralmarkt am Meer',750000,5,''],
['WS','Samoa','Samoa','Apia',-171.77,-13.83,-171.77,-13.39,0.36,'Robert-Louis-Stevenson-Museum',220000,5,''],
['TO','Tonga','Tonga','Nukuʻalofa',-175.2,-21.14,-175.2,-20.7,0.36,'Königspalast aus Holz',100000,5,''],
['TV','Tuvalu','Tuvalu','Funafuti',179.2,-8.52,179.2,-8.08,0.36,'Lagune Te Namo',11000,5,''],
['VU','Vanuatu','Vanuatu','Port Vila',168.32,-17.73,168.32,-17.29,0.36,'Mele-Wasserfälle',320000,5,'']
];
var C=DATA.map(function(d,i){return {i:i,id:d[0],name:d[1],dat:d[2],cap:d[3],cLon:d[4],cLat:d[5],lLon:d[6],lLat:d[7],lSize:d[8],lm:d[9],pop:d[10],cont:CONT[d[11]],short:d[12]||d[1],pLon:(d[13]!==undefined?d[13]:d[4]),pLat:(d[14]!==undefined?d[14]:d[5])};});
var NC=C.length,BYID={};
C.forEach(function(c){BYID[c.id]=c;});
/* Flaggen, die fast gleich aussehen, stehen nie zusammen zur Auswahl */
/* Hauptstädte auf Inseln, die für die Karte zu klein sind: dort wird eine kleine Insel gezeichnet */
var ISLE=' BS KI TV ';
var TWINS={ID:'MC',MC:'ID',TD:'RO',RO:'TD',NL:'LU',LU:'NL'};

/* „zu dem Irak“ -> „zum Irak“, „in der Schweiz“, „von den USA“ */
function prep(p,c){
  var d=c.dat;
  if(d.indexOf('dem ')===0)return {zu:'zum ',in:'im ',von:'vom '}[p]+d.slice(4);
  if(p==='zu'&&d.indexOf('der ')===0)return 'zur '+d.slice(4);
  return p+' '+d;
}
function cap1(s){return s.charAt(0).toUpperCase()+s.slice(1);}

/* ---------- Landkarte ----------
   Grenzen: Natural Earth 1:50 Mio. (gemeinfrei), vereinfacht, als TopoJSON-ähnliche Bögen.
   s/t = Maßstab und Verschiebung, a = Bögen (Differenzen), g = Flächen je Land. XX = Gebiete ohne eigenes Ziel, AQ = Antarktis. */

var ARCS=GEO.a.map(function(a){
  var o=new Float32Array(a.length),x=0,y=0;
  for(var i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o[i]=x*GEO.s[0]+GEO.t[0];o[i+1]=y*GEO.s[1]+GEO.t[1];}
  return o;
});
var arcUse=new Uint8Array(ARCS.length),arcOwner=[];
function ringOf(list,code){
  var r=[];
  list.forEach(function(ai,k){
    var rev=ai<0,a=ARCS[rev?~ai:ai],n=a.length/2,i,j;
    arcUse[rev?~ai:ai]++;
    (arcOwner[rev?~ai:ai]=arcOwner[rev?~ai:ai]||[]).push(code);
    for(i=(k?1:0);i<n;i++){j=rev?n-1-i:i;r.push(a[2*j],a[2*j+1]);}
  });
  if(r.length>=4&&r[0]===r[r.length-2]&&r[1]===r[r.length-1]){r.pop();r.pop();}
  return r;
}
/* SHAPES[code] = Liste von Flächen, jede Fläche = [Außenring, Loch, Loch, …], Ring = [lon,lat,lon,lat,…] */
var SHAPES={};
Object.keys(GEO.g).forEach(function(code){
  SHAPES[code]=GEO.g[code].map(function(poly){return poly.map(function(r){return ringOf(r,code);});});
});

/* ---------- Karte bauen ---------- */
var WORLDS=[],seaMesh=null;
var FOGGLSL='float fd=distance(cameraPosition,vWorld);col=mix(col,uFog,smoothstep(25.0,60.0,fd));';

function buildMap(ctx){
  var FOG=ctx.FOG,SEA=ctx.SEA,SHALLOW=ctx.SHALLOW,uniforms=ctx.uniforms,scene=ctx.scene;
  var world=new THREE.Group();

  /* Farben: Nachbarländer bekommen verschiedene Farben */
  var adj={};C.forEach(function(c){adj[c.id]={};});
  arcOwner.forEach(function(o){if(o&&o.length===2&&o[0]!==o[1]&&adj[o[0]]&&adj[o[1]]){adj[o[0]][o[1]]=1;adj[o[1]][o[0]]=1;}});
  var PAL=[0xf6c1c7,0xfbe0a0,0xbfe3b4,0xd7c1ef,0xf9cfa5,0xe9e1a0,0xf2b6d6,0xd6e8a8,0xecd2b8];
  var order=C.slice().sort(function(x,y){return Object.keys(adj[y.id]).length-Object.keys(adj[x.id]).length;});
  var colOf={};
  order.forEach(function(c){
    var used=PAL.map(function(){return 0;});
    Object.keys(adj[c.id]).forEach(function(n){if(colOf[n]!==undefined)used[colOf[n]]+=10;});
    var best=-1,bs=1e9;
    for(var k=0;k<PAL.length;k++){var kk=(k+c.i)%PAL.length;if(used[kk]<bs){bs=used[kk];best=kk;}}
    colOf[c.id]=best;
  });
  function colorFor(code){
    if(code==='AQ')return new THREE.Color(0xf7fbff);
    if(code==='XX')return new THREE.Color(0xe6e2d6);
    return new THREE.Color(PAL[colOf[code]]);
  }

  /* Landflächen als Dreiecke */
  var pos=[],col=[],idx=[];
  Object.keys(SHAPES).forEach(function(code){
    var cc=colorFor(code);
    SHAPES[code].forEach(function(poly){
      var base=pos.length/3,rings=poly.map(function(r){var v=[];for(var i=0;i<r.length;i+=2)v.push(new THREE.Vector2(wx(r[i]),wz(r[i+1])));return v;});
      if(rings[0].length<3)return;
      var holes=rings.slice(1).filter(function(h){return h.length>=3;});
      var faces=THREE.ShapeUtils.triangulateShape(rings[0],holes);
      [rings[0]].concat(holes).forEach(function(r){r.forEach(function(p){pos.push(p.x,0,p.y);col.push(cc.r,cc.g,cc.b);});});
      faces.forEach(function(f){idx.push(base+f[0],base+f[1],base+f[2]);});
    });
  });
  var lg=new THREE.BufferGeometry();
  lg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  lg.setAttribute('aCol',new THREE.Float32BufferAttribute(col,3));
  lg.setIndex(idx);
  var vs='attribute vec3 aCol;attribute float aA;varying vec3 vCol;varying float vA;varying vec3 vWorld;void main(){vCol=aCol;vA=aA;vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  var landMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:vs,uniforms:{uFog:{value:FOG}},fragmentShader:[
   'varying vec3 vCol;varying vec3 vWorld;uniform vec3 uFog;',
   'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
   'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}',
   'void main(){vec3 col=vCol*(0.94+0.12*vn(vWorld.xz*0.9));'+FOGGLSL+'gl_FragColor=vec4(col,1.0);}'].join('\n')});
  world.add(new THREE.Mesh(lg,landMat));

  /* Grenzlinien und flaches Wasser an der Küste: Bänder entlang der Bögen */
  function strip(a,half,y,fade,P,A,I){
    var n=a.length/2,i;
    for(i=0;i<n;i++){
      var p=Math.max(0,i-1),q=Math.min(n-1,i+1);
      var dx=wx(a[2*q])-wx(a[2*p]),dz=wz(a[2*q+1])-wz(a[2*p+1]),l=Math.sqrt(dx*dx+dz*dz)||1;
      var nx=-dz/l*half,nz=dx/l*half,x=wx(a[2*i]),z=wz(a[2*i+1]),b=P.length/3;
      if(fade){
        P.push(x+nx,y,z+nz,x,y,z,x-nx,y,z-nz);A.push(0,1,0);
        if(i<n-1)I.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4);
      }else{
        P.push(x+nx,y,z+nz,x-nx,y,z-nz);A.push(1,1);
        if(i<n-1)I.push(b,b+1,b+2,b+1,b+3,b+2);
      }
    }
  }
  var bp=[],ba=[],bi=[],cp=[],ca=[],ci=[];
  ARCS.forEach(function(a,k){
    var o=arcOwner[k]||[];
    if(arcUse[k]>=2)strip(a,0.045,0.02,false,bp,ba,bi);
    else if(o[0]!=='AQ'||a.length>40)strip(a,0.45,-0.03,true,cp,ca,ci);
  });
  function stripMesh(P,A,I,frag,transparent,un){
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    g.setAttribute('aA',new THREE.Float32BufferAttribute(A,1));
    g.setIndex(I);
    return new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:transparent,depthWrite:!transparent,vertexShader:vs,uniforms:un,fragmentShader:frag}));
  }
  world.add(stripMesh(cp,ca,ci,'varying float vA;varying vec3 vWorld;uniform vec3 uShallow;uniform vec3 uFog;uniform float uTime;void main(){vec3 col=uShallow;float a=vA*vA*0.8;float foam=smoothstep(0.75,1.0,vA)*(0.5+0.5*sin(uTime*2.0+vWorld.x*2.0+vWorld.z*2.0));col=mix(col,vec3(1.0),foam*0.4);'+FOGGLSL+'gl_FragColor=vec4(col,a);}',true,{uShallow:{value:SHALLOW},uFog:{value:FOG},uTime:uniforms.uTime}));
  world.add(stripMesh(bp,ba,bi,'varying vec3 vWorld;uniform vec3 uFog;void main(){vec3 col=vec3(1.0,0.98,0.9);'+FOGGLSL+'gl_FragColor=vec4(col,1.0);}',false,{uFog:{value:FOG}}));

  /* Berge */
  var mts=[],seed=7;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  function range(pts,step,hmax){
    for(var i=0;i<pts.length-2;i+=2){
      var x0=pts[i],y0=pts[i+1],x1=pts[i+2],y1=pts[i+3];
      var len=Math.hypot((x1-x0)*KX,(y1-y0)*KY),n=Math.max(1,Math.round(len/step));
      for(var k=0;k<=n;k++){
        var f=k/n;
        mts.push({x:wx(x0+(x1-x0)*f+(rnd()-0.5)*0.8),z:wz(y0+(y1-y0)*f+(rnd()-0.5)*0.6),h:hmax*(0.55+rnd()*0.45),s:0.7+rnd()*0.7,r:rnd()*6});
      }
    }
  }
  range([6.8,45.5,9.5,46.4,13.5,47.0,15.0,47.4],1.0,1.5);
  range([-1.8,43.0,0.5,42.7,3.0,42.5],1.0,1.1);
  range([6.5,60.5,8.5,62.0,12.0,64.5,15.5,67.5,19.0,68.8],1.2,1.2);
  range([19.0,49.4,24.0,48.2,25.5,45.5],1.2,0.9);
  range([40.5,43.5,44.0,42.8,47.5,41.6],1.1,1.5);
  range([59.0,52.0,59.5,58.0,60.5,64.0],1.6,0.8);
  range([74.0,35.8,78.0,32.5,82.0,30.2,86.0,28.2,90.0,28.0,94.5,28.6],1.0,1.9);
  range([71.0,41.6,78.0,42.0,84.0,42.6],1.4,1.3);
  range([86.5,49.5,92.0,47.0],1.3,1.1);
  range([46.0,35.0,50.0,32.2,54.0,29.6],1.4,1.1);
  range([137.4,36.2,138.7,35.5],1.0,1.1);
  range([-8.0,31.0,-4.0,33.0,2.0,34.4,7.0,35.4],1.4,1.0);
  range([37.5,13.0,39.0,9.5],1.3,1.0);
  range([37.35,-3.07,37.4,-3.0],1.0,1.6);
  range([28.2,-30.6,29.5,-28.8],1.2,0.9);
  range([-150.5,63.0,-145.0,62.2],1.3,1.6);
  range([-125.0,58.0,-118.5,52.0,-114.0,47.0,-110.0,43.0,-106.0,38.5],1.5,1.4);
  range([-83.0,35.5,-79.0,38.5,-76.0,41.2],1.6,0.6);
  range([-106.0,27.0,-103.0,22.0,-99.0,19.2],1.6,1.0);
  range([-72.5,8.0,-77.5,0.5,-77.0,-8.0,-72.5,-14.5,-68.0,-21.0,-69.8,-30.0,-71.0,-38.0,-72.8,-47.0],1.5,1.6);
  range([146.5,-37.0,150.0,-33.5,152.0,-28.5],1.6,0.7);
  range([168.8,-44.8,171.2,-43.0],1.2,1.1);
  var rock=new THREE.InstancedMesh(new THREE.ConeGeometry(0.6,1,5),new THREE.MeshLambertMaterial({color:0x8f8776,flatShading:true}),mts.length);
  var snowy=mts.filter(function(m){return m.h>0.95;});
  var snow=new THREE.InstancedMesh(new THREE.ConeGeometry(0.28,0.4,5),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),snowy.length);
  var dm=new THREE.Object3D();
  mts.forEach(function(m,i){dm.position.set(m.x,m.h/2,m.z);dm.scale.set(m.s,m.h,m.s);dm.rotation.set(0,m.r,0);dm.updateMatrix();rock.setMatrixAt(i,dm.matrix);});
  snowy.forEach(function(m,i){dm.position.set(m.x,m.h*0.8,m.z);dm.scale.set(m.s,m.h*0.9,m.s);dm.rotation.set(0,m.r,0);dm.updateMatrix();snow.setMatrixAt(i,dm.matrix);});
  rock.frustumCulled=false;snow.frustumCulled=false;
  world.add(rock,snow);

  /* Die Welt dreimal nebeneinander, damit man rund um die Erde fliegen kann */
  WORLDS=[world,world.clone(),world.clone()];
  WORLDS.forEach(function(w,i){w.position.x=(i-1)*MW;scene.add(w);});

  /* Meer */
  seaMesh=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.ShaderMaterial({
    vertexShader:'varying vec3 vWorld;void main(){vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'varying vec3 vWorld;uniform vec3 uSea;uniform vec3 uFog;uniform float uTime;void main(){vec3 col=uSea+0.025*sin(vWorld.x*1.9+uTime*1.3)*sin(vWorld.z*1.5+uTime*1.0);'+FOGGLSL+'gl_FragColor=vec4(col,1.0);}',
    uniforms:{uSea:{value:SEA},uFog:{value:FOG},uTime:uniforms.uTime}}));
  seaMesh.rotation.x=-Math.PI/2;seaMesh.position.y=-0.08;scene.add(seaMesh);

  /* Minikarte (einmal vorzeichnen) */
  var mm=document.createElement('canvas');mm.width=360;mm.height=Math.round(360*MH/MW);
  var mx=mm.getContext('2d');
  mx.fillStyle='#3b9fd8';mx.fillRect(0,0,mm.width,mm.height);
  Object.keys(SHAPES).forEach(function(code){
    mx.fillStyle=code==='AQ'?'#f2f8fc':'#9bd68a';
    SHAPES[code].forEach(function(poly){
      var r=poly[0];mx.beginPath();
      for(var i=0;i<r.length;i+=2){var X=(r[i]+180)/360*mm.width,Y=(LATN-r[i+1])/(LATN-LATS)*mm.height;if(i)mx.lineTo(X,Y);else mx.moveTo(X,Y);}
      mx.closePath();mx.fill();
    });
  });
  return {mini:mm,update:function(P){
    /* Die drei Karten und das Meer zum Flugzeug holen */
    var k0=Math.round(P.x/MW);
    for(var i=0;i<3;i++)WORLDS[i].position.x=(k0+i-1)*MW;
    seaMesh.position.x=P.x;seaMesh.position.z=P.z;
  }};
}

/* Hauptstädte auf Inseln, die für die Karte zu klein sind: eine kleine Insel unter der Stecknadel */
var isleGeo=null,sandMat=null,grasMat=null;
function pinExtra(c,g){
  if(ISLE.indexOf(' '+c.id+' ')<0)return;
  if(!isleGeo){isleGeo=new THREE.CircleGeometry(0.5,9);sandMat=new THREE.MeshBasicMaterial({color:0xf3e3b0});grasMat=new THREE.MeshBasicMaterial({color:0xbfe3b4});}
  var sand=new THREE.Mesh(isleGeo,sandMat);sand.rotation.x=-Math.PI/2;sand.position.y=0.015;
  var gras=new THREE.Mesh(isleGeo,grasMat);gras.rotation.x=-Math.PI/2;gras.position.y=0.03;gras.scale.setScalar(0.72);
  g.add(sand,gras);
}

/* ---------- Flaggen: Bilder aus shared/vendor (flag-icons), kein fremder Server ---------- */
var flagOK={};
function flagURL(c){return FLAGS+c.id.toLowerCase()+'.svg';}
function loadFlags(list,cb){
  var todo=list.filter(function(c){return flagOK[c.id]===undefined;}),n=todo.length,finished=false;
  function done(){if(finished)return;finished=true;cb(list.every(function(c){return flagOK[c.id];}));}
  if(!n){done();return;}
  todo.forEach(function(c){
    var im=new Image();
    im.onload=function(){flagOK[c.id]=true;if(--n===0)done();};
    im.onerror=function(){flagOK[c.id]=false;if(--n===0)done();};
    im.src=flagURL(c);
  });
  setTimeout(function(){if(!finished){todo.forEach(function(c){if(flagOK[c.id]===undefined)delete flagOK[c.id];});finished=true;cb(false);}},8000);
}

/* ---------- Fragen ---------- */
function buildQs(c){
  var others=C.filter(function(x){return x!==c;});
  var qs=[];
  qs.push({type:'flag',t:'Welche Flagge gehört '+prep('zu',c)+'?',ans:c.id,flags:shuffle(shuffle(others.filter(function(x){return TWINS[c.id]!==x.id;})).slice(0,3).concat([c]))});
  var caps=shuffle(others.filter(function(x){return x.cap!==c.cap;})).slice(0,3).map(function(x){return x.cap;});
  qs.push({t:'Wie heißt die Hauptstadt '+prep('von',c)+'?',ans:c.cap,opts:shuffle(caps.concat([c.cap]))});
  var lms=shuffle(others).slice(0,3).map(function(x){return x.lm;});
  qs.push({t:'Welche Sehenswürdigkeit gibt es in '+c.cap+'?',ans:c.lm,opts:shuffle(lms.concat([c.lm]))});
  var po=popOpts(c,2.5e9);
  qs.push({t:'Wie viele Menschen leben ungefähr '+prep('in',c)+'?',ans:po.ans,opts:po.opts});
  return qs;
}

/* Entfernung auf der Erdkugel in km */
function mod(a,n){return ((a%n)+n)%n;}
function km(lon1,lat1,lon2,lat2){
  var r=Math.PI/180,a=Math.sin((lat2-lat1)*r/2),b=Math.sin((lon2-lon1)*r/2);
  var h=a*a+Math.cos(lat1*r)*Math.cos(lat2*r)*b*b;
  return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}

const bauwerke = createBauwerke({ wx, wz });

const flug = createFlug({
  ziele: C, MW, MH, wx, wz, wrap: true,
  start: { lon: 10, lat: 50.3 },
  rand: { z0: wz(78), z1: wz(-55), text: 'Brr, hier ist es zu kalt – dreh um! 🥶' },
  flug: { speed: 7, turn: 1.3, boost: 2.4, slow: 0.5, climb: 3, rLand: 2.3, near: 0.3 },
  buildMap, pinExtra,
  label: { text: (c) => c.short, y: (c) => 0.75 + c.lSize * 0.25, fs: 48, lazy: true },
  clouds: { n: 34, follow: true },
  zielNahe: 6,
  flagURL, loadFlags, buildQs,
  sterne2: 3,
  mini: { eckig: true, ring: 7 },
  extras: bauwerke,
  texte: {
    landen: (c) => cap1(prep('in', c)),
    gelandet: (c) => prep('in', c),
    ergebnis: (c) => '<p>🌍 Kontinent: <b>' + c.cont + '</b></p>' +
      '<p>🏙️ Die Hauptstadt ' + prep('von', c) + ' ist <b>' + c.cap + '</b>.</p>' +
      '<p>📍 Dort gibt es: <b>' + c.lm + '</b></p>',
    gewinn: { titel: 'Du bist Welt-Meister!', text: (n) => 'Du hast alle ' + n + ' Länder der Welt besucht und ihre Hauptstädte gelernt.' },
    start: '<div class="gt-emoji">✈️🌍</div><h1>Flug über die Welt</h1>' +
      '<p>Flieg mit dem Flugzeug um die ganze Welt! Folge dem <b>orangen Pfeil</b> zum Ziel-Land, lande bei der <b>gelben Kugel</b> (Hauptstadt) und beantworte die Fragen.</p>' +
      '<p>🏛️ Unterwegs warten <b>' + bauwerke.anzahl + ' berühmte Bauwerke</b> – zum Beispiel der Eiffelturm. Lande beim <b>goldenen Ring</b> daneben und erfahre etwas darüber!</p>' +
      '<p>Es gibt <b>' + C.length + ' Länder</b> auf 6 Kontinenten. Dein Spielstand wird gespeichert – du kannst jederzeit weiterspielen.</p>' +
      '<p class="gt-small">📱 Handy: ◀ ▶ gedrückt halten, 🚀 = schneller<br>💻 Computer: Pfeiltasten oder A/D · W = schneller · S = langsamer · Leertaste = landen</p>',
    entfernung: (z, P) => {
      var d = km(mod(P.x / KX + 180, 360) - 180, LATC - P.z / KY, z.cLon, z.cLat);
      return z.cont + ' · ca. ' + (d < 1000 ? Math.round(d / 10) * 10 : Math.round(d / 100) * 100) + ' km';
    },
  },
});

const kit = startKit({
  key: 'weltflug', orientation: 'any', saveKey: 'weltflug_v1',
  pause: flug.pause, resume: flug.resume, sound: { setMuted: flug.setMuted },
});
flug.start(kit);
