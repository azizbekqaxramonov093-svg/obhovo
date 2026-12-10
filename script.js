/* =====================================================================
   GLOBAL WEATHER PRO — script.js
   Arxitektura:
     1) Sozlamalar va tarjimalar      6) Prognoz bo'limlari (bugun, soatlik, 7/30 kun)
     2) Holat va saqlash              7) Kalendar va hudud tanlash
     3) Tarmoq qatlami (kesh)         8) Xarita
     4) Vaqt mintaqasi, birliklar     9) Havo sifati, ogohlantirish, ro'yxatlar
     5) Qidiruv va joylashuv         10) Fon animatsiyasi va ishga tushirish
   Barcha ob-havo qiymatlari faqat API dan olinadi; yo'q qiymat "—" bo'ladi.
   ===================================================================== */
'use strict';

/* ---------- 1. Sozlamalar va tarjimalar ---------- */
const API = {
  forecast: 'https://api.open-meteo.com/v1/forecast',
  geo: 'https://geocoding-api.open-meteo.com/v1/search',
  air: 'https://air-quality-api.open-meteo.com/v1/air-quality',
  ensemble: 'https://ensemble-api.open-meteo.com/v1/ensemble',
  regions: 'https://countriesnow.space/api/v0.1/countries',
  radar: 'https://api.rainviewer.com/public/weather-maps.json',
  myPlace: 'https://api.bigdatacloud.net/data/reverse-geocode-client',
  reverse: 'https://nominatim.openstreetmap.org/reverse',
  nws: 'https://api.weather.gov/alerts/active'
};
const REFRESH_MS = 10 * 60 * 1000;
const HOURLY_DAYS = 16;   // Open-Meteo soatlik prognoz chegarasi
const OUTLOOK_DAYS = 35;  // GEFS ansambl chegarasi

/* Har bir kalit: [uz, ru, en] */
const T = {
  searchPh:['Shahar nomini yozing…','Введите название города…','Type a city name…'],
  myLocation:['Mening joylashuvim','Моё местоположение','My location'], tempUnit:['Harorat birligi','Единица температуры','Temperature unit'],
  windUnit:['Shamol birligi','Единица ветра','Wind unit'], theme:['Tungi/kunduzgi rejim','Тёмная/светлая тема','Dark/light mode'],
  language:['Til','Язык','Language'], menu:['Menyu','Меню','Menu'], favorite:['Sevimlilarga qo‘shish/olib tashlash','Добавить/убрать из избранного','Add/remove favorite'],
  navToday:['Bugun','Сегодня','Today'], navHourly:['Soatlik','По часам','Hourly'], navPlanner:['Kalendar','Календарь','Calendar'],
  navWeek:['7 kun','7 дней','7 days'], navMonth:['30 kun','30 дней','30 days'], navMap:['Xarita','Карта','Map'],
  navWindMap:['Shamol xaritasi','Карта ветра','Wind map'], navRainMap:['Yog‘in xaritasi','Карта осадков','Precipitation map'],
  navAir:['Havo, UV, Quyosh','Воздух, УФ, Солнце','Air, UV, Sun'], navAlerts:['Ogohlantirishlar','Предупреждения','Alerts'],
  navWorld:['Dunyo','Мир','World'], navCompare:['Solishtirish','Сравнение','Compare'], navSaved:['Saqlanganlar','Сохранённые','Saved'],
  offline:['Internet aloqasi yo‘q. Saqlangan ma’lumotlar ko‘rsatilmoqda (bo‘lsa).','Нет интернета. Показаны сохранённые данные (если есть).','You are offline. Showing saved data, if any.'],
  retry:['Qayta yuklash','Повторить','Retry'], loading:['Yuklanmoqda…','Загрузка…','Loading…'], refresh:['Yangilash','Обновить','Refresh'],
  errLoad:['Ob-havo ma’lumotini olib bo‘lmadi.','Не удалось получить погоду.','Could not load weather data.'],
  errRate:['So‘rovlar limiti oshdi. Birozdan keyin urinib ko‘ring.','Превышен лимит запросов. Попробуйте позже.','Request limit reached. Try again shortly.'],
  stale:['Eski ma’lumot ko‘rsatilmoqda, olingan vaqti:','Показаны старые данные, получены:','Showing older data, retrieved:'],
  updated:['Yangilandi:','Обновлено:','Updated:'], unavailable:['Hozircha ma’lumot olib bo‘lmadi.','Данные сейчас недоступны.','Data is unavailable right now.'],
  noData:['Ma’lumot yo‘q','Нет данных','No data'], noResults:['Hech narsa topilmadi','Ничего не найдено','No results'],
  temperature:['Harorat','Температура','Temperature'], feels:['His qilinadi','Ощущается','Feels like'], condition:['Holat','Состояние','Condition'],
  wind:['Shamol','Ветер','Wind'], gusts:['Shamol zarbi','Порывы','Gusts'], humidity:['Namlik','Влажность','Humidity'], pressure:['Bosim','Давление','Pressure'],
  visibility:['Ko‘rinish','Видимость','Visibility'], uv:['UV indeksi','УФ-индекс','UV index'], clouds:['Bulutlilik','Облачность','Cloud cover'],
  rainProb:['Yog‘in ehtimoli','Вероятность осадков','Precipitation chance'], precip:['Yog‘in miqdori','Осадки','Precipitation'],
  sunrise:['Quyosh chiqishi','Восход','Sunrise'], sunset:['Quyosh botishi','Закат','Sunset'], moonrise:['Oy chiqishi','Восход Луны','Moonrise'],
  moonset:['Oy botishi','Заход Луны','Moonset'], daylight:['Kunduz davomiyligi','Долгота дня','Day length'], maxT:['Maksimal','Макс.','High'], minT:['Minimal','Мин.','Low'],
  now:['Hozir','Сейчас','Now'], today:['Bugun','Сегодня','Today'], tomorrow:['Ertaga','Завтра','Tomorrow'], inHours:['{n} soatdan keyin','Через {n} ч','In {n} h'],
  hourlyTitle:['Soatma-soat prognoz','Почасовой прогноз','Hour-by-hour forecast'], chartTitle:['Harorat grafigi','График температуры','Temperature chart'],
  plannerTitle:['Sana va vaqt bo‘yicha prognoz','Прогноз на дату и время','Forecast by date and time'],
  plannerHint:['Vaqt tanlangan shaharning mahalliy vaqti bo‘yicha olinadi.','Время считается по местному времени выбранного города.','Time is the selected city’s local time.'],
  date:['Sana','Дата','Date'], time:['Soat','Время','Time'], country:['Davlat','Страна','Country'], region:['Viloyat / shtat','Регион / штат','Region / state'],
  city:['Shahar','Город','City'], cityType:['yoki shahar nomini yozing','или введите город','or type a city'], searchBtn:['Qidirish','Найти','Search'],
  choose:['— tanlang —','— выберите —','— choose —'], currentCity:['— joriy shahar —','— текущий город —','— current city —'],
  regionsFail:['Hududlar ro‘yxati yuklanmadi. Shahar nomini yozib qidiring.','Список регионов не загрузился. Введите название города.','Region list failed to load. Type the city name instead.'],
  regionsNone:['Bu yerda ro‘yxat yo‘q. Shahar nomini yozib qidiring.','Списка нет. Введите название города.','No list here. Type the city name instead.'],
  pickMatch:['Aniq moslikni tanlang:','Выберите нужный вариант:','Pick the right match:'],
  keyHourly:['soatlik prognoz','почасовой прогноз','hourly forecast'], keyOutlook:['faqat ehtimoliy kunlik ko‘rinish','только вероятностный обзор','daily outlook only'],
  prevMonth:['Oldingi oy','Предыдущий месяц','Previous month'], nextMonth:['Keyingi oy','Следующий месяц','Next month'],
  past:['Bu vaqt o‘tib ketgan. Hozirgi yoki kelajakdagi vaqtni tanlang.','Это время уже прошло. Выберите будущее.','That time has passed. Choose a present or future time.'],
  tooFar:['{date} prognoz chegarasidan tashqarida. Soatlik prognoz {h} kungacha, ehtimoliy kunlik ko‘rinish {o} kungacha mavjud. Bu sana uchun taxmin o‘ylab topilmaydi.','{date} вне горизонта прогноза. Почасовой — до {h} дней, вероятностный — до {o} дней. Прогноз на эту дату не выдумывается.','{date} is beyond the forecast horizon. Hourly forecasts reach {h} days and probabilistic daily outlooks {o} days. Nothing is invented for this date.'],
  outlookOnly:['Bu sana uchun aniq soatlik prognoz yo‘q. Quyida faqat ansambl (ehtimoliy) kunlik ko‘rinish, ishonchliligi past.','Почасового прогноза нет. Ниже только ансамблевый суточный обзор с низкой надёжностью.','No hourly forecast for this date. Below is only a low-confidence ensemble daily outlook.'],
  dstGap:['Yozgi vaqtga o‘tish sababli bu mahalliy soat mavjud emas.','Этого местного часа нет из-за перехода на летнее время.','This local hour does not exist because of a daylight-saving change.'],
  weekTitle:['7 kunlik prognoz','Прогноз на 7 дней','7-day forecast'], dayHours:['Kun davomida','В течение дня','During the day'],
  monthTitle:['30 kunlik ehtimoliy ko‘rinish','Обзор на 30 дней','30-day outlook'],
  monthNote:['Ishonchlilik izohi: bu NOAA GEFS ansambl modeli (31 variant) asosidagi ehtimoliy ko‘rinish, aniq prognoz emas. 7 kundan keyin xatolik sezilarli oshadi, 15 kundan keyin faqat umumiy tendensiya sifatida qarang.','О надёжности: это ансамбль NOAA GEFS (31 вариант), а не точный прогноз. После 7 дней ошибка заметно растёт, после 15 дней это лишь тенденция.','Reliability: this is a NOAA GEFS ensemble (31 members), not an exact forecast. Error grows markedly after day 7; after day 15 treat it as a trend only.'],
  range:['Ehtimoliy oraliq','Вероятный разброс','Likely range'], confidence:['Ishonchlilik','Надёжность','Confidence'], high:['yuqoriroq','выше','higher'], mid:['o‘rtacha','средняя','medium'], low:['past','низкая','low'],
  wetShare:['Yog‘inli variantlar','Варианты с осадками','Members with rain'],
  mapTitle:['Interaktiv dunyo xaritasi','Интерактивная карта мира','Interactive world map'], mapTime:['Prognoz vaqti','Время прогноза','Forecast time'],
  lNone:['Oddiy','Обычная','Plain'], lTemp:['Harorat','Температура','Temperature'], lPrecip:['Yomg‘ir/yog‘in','Дождь/осадки','Rain'], lSnow:['Qor','Снег','Snow'], lCloud:['Bulut','Облака','Clouds'], lWind:['Shamol','Ветер','Wind'], lRadar:['Radar (kuzatuv)','Радар','Radar (observed)'],
  mapHint:['Istalgan joyni bosing. Qatlamlar ko‘rinayotgan hududdagi model nuqtalaridan chiziladi.','Нажмите на карту. Слои строятся по точкам модели в видимой области.','Click anywhere. Layers are drawn from model points in the visible area.'],
  radarNote:['RainViewer radari: so‘nggi kuzatuv. Radar qamrovi hamma joyda yo‘q.','Радар RainViewer: последнее наблюдение. Покрытие не везде.','RainViewer radar: latest observation. Coverage is not global.'],
  mapNoLib:['Xarita kutubxonasi yuklanmadi. Internetni tekshirib sahifani yangilang.','Не загрузилась библиотека карты. Обновите страницу.','The map library did not load. Check your connection and reload.'],
  openCity:['Shu joyni ochish','Открыть это место','Open this place'],
  airTitle:['Havo sifati','Качество воздуха','Air quality'], uvTitle:['UV indeksi','УФ-индекс','UV index'], sunTitle:['Quyosh va Oy','Солнце и Луна','Sun and Moon'],
  aqiLevels:['Yaxshi|Qoniqarli|O‘rtacha|Yomon|Juda yomon|O‘ta yomon','Хорошее|Приемлемое|Умеренное|Плохое|Очень плохое|Крайне плохое','Good|Fair|Moderate|Poor|Very poor|Extremely poor'],
  uvLevels:['Past|O‘rtacha|Yuqori|Juda yuqori|Ekstremal','Низкий|Умеренный|Высокий|Очень высокий|Экстремальный','Low|Moderate|High|Very high|Extreme'],
  uvAdvice:['3 va undan yuqori bo‘lsa quyoshdan himoyalaning.','При 3 и выше защищайтесь от солнца.','Use sun protection at 3 and above.'],
  todayMax:['Bugungi maksimum','Максимум сегодня','Today’s maximum'],
  alertsTitle:['Ob-havo ogohlantirishlari','Погодные предупреждения','Weather alerts'],
  official:['Rasmiy ogohlantirishlar (AQSH NWS)','Официальные (NWS США)','Official alerts (US NWS)'],
  noOfficial:['Rasmiy ogohlantirishlar bu saytda faqat AQSH uchun ulangan. Boshqa davlatlarda milliy gidrometeorologiya xizmatini kuzating.','Официальные предупреждения подключены только для США. В других странах следите за национальной метеослужбой.','Official alerts are connected for the US only. Elsewhere, follow your national weather service.'],
  noneActive:['Faol rasmiy ogohlantirish yo‘q.','Активных предупреждений нет.','No active official alerts.'],
  modelNotes:['Model asosidagi xabarlar (rasmiy emas, keyingi 48 soat)','Сигналы по модели (не официальные, 48 ч)','Model-based notices (not official, next 48 h)'],
  noNotes:['Chegara qiymatlaridan oshgan holat kutilmayapti.','Пороговые значения не превышаются.','No thresholds are expected to be exceeded.'],
  aStorm:['Momaqaldiroq','Гроза','Thunderstorm'], aWind:['Kuchli shamol zarbi','Сильные порывы ветра','Strong gusts'], aRain:['Kuchli yog‘in','Сильные осадки','Heavy precipitation'], aHeat:['Jazirama','Жара','Heat'], aCold:['Qattiq sovuq','Сильный мороз','Severe cold'], aIce:['Muzlovchi yomg‘ir','Ледяной дождь','Freezing rain'], aSnow:['Kuchli qor','Сильный снег','Heavy snow'], aUv:['Juda yuqori UV','Очень высокий УФ','Very high UV'], aFog:['Tuman','Туман','Fog'],
  worldTitle:['Dunyo ob-havosi','Погода в мире','World weather'], compareTitle:['Shaharlarni solishtirish (4 tagacha)','Сравнение городов (до 4)','Compare cities (up to 4)'],
  cmpPh:['Solishtirish uchun shahar…','Город для сравнения…','City to compare…'], addCurrent:['Joriy shaharni qo‘shish','Добавить текущий','Add current city'],
  cmpEmpty:['Solishtirish uchun shahar qo‘shing.','Добавьте города для сравнения.','Add cities to compare.'], cmpFull:['4 tadan ortiq qo‘shib bo‘lmaydi.','Не более 4 городов.','Up to 4 cities.'],
  localTimeL:['Mahalliy vaqt','Местное время','Local time'], remove:['Olib tashlash','Удалить','Remove'],
  favTitle:['Sevimli shaharlar','Избранные города','Favorite cities'], favEmpty:['Hali yo‘q. Yuqoridagi ☆ tugmasini bosing.','Пока пусто. Нажмите ☆.','None yet. Press ☆ above.'],
  recentTitle:['Oxirgi qidiruvlar','Недавние','Recent searches'], clear:['Tozalash','Очистить','Clear'], recentEmpty:['Hozircha bo‘sh.','Пока пусто.','Nothing yet.'],
  geoDenied:['Joylashuvni aniqlab bo‘lmadi. Brauzerda ruxsat bering yoki shaharni qidiring.','Не удалось определить местоположение. Разрешите доступ или найдите город.','Could not get your location. Allow access or search for a city.'],
  myPlaceName:['Mening joylashuvim','Моё местоположение','My location'], point:['Tanlangan nuqta','Выбранная точка','Selected point'],
  bigLabel:['Hozir','Сейчас','Now'], dataTime:['ma’lumot vaqti {t}','данные на {t}','data as of {t}'],
  todayRange:['Bugun: eng yuqori {hi}, eng past {lo}','Сегодня: макс {hi}, мин {lo}','Today: high {hi}, low {lo}'],
  outRain:['Keyingi 6 soatda yog‘in ehtimoli: {p} (taxminan {mm} mm)','В ближайшие 6 ч вероятность осадков: {p} (≈{mm} мм)','Next 6 h precipitation chance: {p} (≈{mm} mm)'],
  outDry:['Keyingi 6 soatda yog‘in kutilmaydi','В ближайшие 6 ч осадков не ожидается','No precipitation expected in the next 6 h'],
  consLine:['Modellar: {list} → o‘rtacha {avg}','Модели: {list} → среднее {avg}','Models: {list} → consensus {avg}'],
  consNote:['Boshqa saytlar o‘z model yoki stansiyasidan foydalanadi, shuning uchun 1–2° farq tabiiy. “His qilinadi” ham alohida raqam.','Другие сайты используют свои модели или станции, разница в 1–2° нормальна. «Ощущается» — отдельное число.','Other sites use their own models or stations, so 1–2° differences are normal. “Feels like” is a separate number.'],
  tzDiff:['Bu — {place} mahalliy vaqti. Qurilmangizda hozir {device}; farq {diff} soat.','Это местное время: {place}. На вашем устройстве {device}; разница {diff} ч.','This is local time in {place}. Your device shows {device}; difference {diff} h.'],
  sources:['Ma’lumotlar model prognozi bo‘lib, haqiqiy holatdan farq qilishi mumkin.','Данные — модельный прогноз и могут отличаться от фактической погоды.','Data are model forecasts and may differ from actual conditions.']
};
const MONTHS = {
  uz:'yanvar,fevral,mart,aprel,may,iyun,iyul,avgust,sentabr,oktabr,noyabr,dekabr',
  ru:'января,февраля,марта,апреля,мая,июня,июля,августа,сентября,октября,ноября,декабря',
  en:'January,February,March,April,May,June,July,August,September,October,November,December'
};
const WEEKDAYS = { uz:'Yak,Du,Se,Chor,Pay,Ju,Shan', ru:'Вс,Пн,Вт,Ср,Чт,Пт,Сб', en:'Sun,Mon,Tue,Wed,Thu,Fri,Sat' };
/* WMO ob-havo kodlari: [guruh, uz, ru, en] */
const WMO = {
  0:['clear','Ochiq havo','Ясно','Clear'],1:['clear','Asosan ochiq','Преимущественно ясно','Mainly clear'],2:['partly','Qisman bulutli','Переменная облачность','Partly cloudy'],3:['cloudy','Bulutli','Пасмурно','Overcast'],
  45:['fog','Tuman','Туман','Fog'],48:['fog','Qirovli tuman','Изморозь','Rime fog'],51:['drizzle','Yengil shivalama','Слабая морось','Light drizzle'],53:['drizzle','Shivalama','Морось','Drizzle'],55:['drizzle','Kuchli shivalama','Сильная морось','Dense drizzle'],
  56:['rain','Muzlovchi shivalama','Ледяная морось','Freezing drizzle'],57:['rain','Kuchli muzlovchi shivalama','Сильная ледяная морось','Dense freezing drizzle'],61:['rain','Yengil yomg‘ir','Небольшой дождь','Light rain'],63:['rain','Yomg‘ir','Дождь','Rain'],65:['rain','Kuchli yomg‘ir','Сильный дождь','Heavy rain'],
  66:['rain','Muzlovchi yomg‘ir','Ледяной дождь','Freezing rain'],67:['rain','Kuchli muzlovchi yomg‘ir','Сильный ледяной дождь','Heavy freezing rain'],71:['snow','Yengil qor','Небольшой снег','Light snow'],73:['snow','Qor','Снег','Snow'],75:['snow','Kuchli qor','Сильный снег','Heavy snow'],77:['snow','Qor donalari','Снежные зёрна','Snow grains'],
  80:['rain','Yengil jala','Слабый ливень','Light showers'],81:['rain','Jala','Ливень','Showers'],82:['rain','Kuchli jala','Сильный ливень','Violent showers'],85:['snow','Qor jalasi','Снегопад','Snow showers'],86:['snow','Kuchli qor jalasi','Сильный снегопад','Heavy snow showers'],
  95:['storm','Momaqaldiroq','Гроза','Thunderstorm'],96:['storm','Do‘lli momaqaldiroq','Гроза с градом','Thunderstorm with hail'],99:['storm','Kuchli do‘lli momaqaldiroq','Сильная гроза с градом','Severe hailstorm']
};
const COUNTRY_CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
/* O'zbekcha yozilishlar → geokoder tushunadigan nomlar */
const ALIASES = { toshkent:'Tashkent', samarqand:'Samarkand', buxoro:'Bukhara', xiva:'Khiva', andijon:'Andijan', namangan:'Namangan', 'fargʻona':'Fergana', "farg'ona":'Fergana', 'farg‘ona':'Fergana', fargona:'Fergana', nukus:'Nukus', qarshi:'Karshi', termiz:'Termez', jizzax:'Jizzakh', guliston:'Gulistan', navoiy:'Navoiy', urganch:'Urgench', "qo'qon":'Kokand', 'qo‘qon':'Kokand', "marg'ilon":'Margilan', 'marg‘ilon':'Margilan', dubay:'Dubai', istambul:'Istanbul', tokio:'Tokyo', moskva:'Moscow', pekin:'Beijing', parij:'Paris', rim:'Rome', 'nyu york':'New York', 'nyu-york':'New York', qohira:'Cairo' };
const mk = (name, admin1, country_code, latitude, longitude, timezone) => ({ name, admin1, country_code, latitude, longitude, timezone });
const DEFAULT_PLACE = mk('Tashkent','Tashkent','UZ',41.26465,69.21627,'Asia/Tashkent');
const WORLD = [DEFAULT_PLACE, mk('Samarkand','Samarqand','UZ',39.65417,66.95972,'Asia/Samarkand'), mk('London','England','GB',51.50853,-0.12574,'Europe/London'),
  mk('New York','New York','US',40.71427,-74.00597,'America/New_York'), mk('Tokyo','Tokyo','JP',35.6895,139.69171,'Asia/Tokyo'), mk('Istanbul','Istanbul','TR',41.01384,28.94966,'Europe/Istanbul'),
  mk('Dubai','Dubai','AE',25.07725,55.30927,'Asia/Dubai'), mk('Moscow','Moscow','RU',55.75222,37.61556,'Europe/Moscow'), mk('Paris','Île-de-France','FR',48.85341,2.3488,'Europe/Paris'),
  mk('Beijing','Beijing','CN',39.9075,116.39723,'Asia/Shanghai'), mk('Sydney','New South Wales','AU',-33.86785,151.20732,'Australia/Sydney'), mk('Cairo','Cairo','EG',30.06263,31.24967,'Africa/Cairo')];

/* ---------- 2. Holat va saqlash ---------- */
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('gwp.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gwp.' + k, JSON.stringify(v)); } catch { /* xotira to'la yoki bloklangan */ } }
};
const S = {
  lang: store.get('lang', 'uz'), temp: store.get('temp', 'C'), speed: store.get('speed', 'kmh'),
  theme: store.get('theme', matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'),
  place: store.get('place', DEFAULT_PLACE), favs: store.get('favs', []), recent: store.get('recent', []), compare: store.get('compare', []),
  data: null, cons: {}, fetchedAt: 0, air: null, moon: null, month: null, nws: null,
  pick: { offset: 0 }, chartHours: 24, day: null, plan: null, cal: null, seq: 0
};
const $ = id => document.getElementById(id);
const li = () => ({ uz: 0, ru: 1, en: 2 }[S.lang] ?? 0);
const t = (k, vars = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replace('{' + a + '}', b), T[k]?.[li()] ?? k);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const num = v => typeof v === 'number' && Number.isFinite(v);

/* ---------- 3. Tarmoq: timeout, kesh, takroriy so'rovlarni birlashtirish ---------- */
const cache = new Map();
function getJSON(url, { ttl = 5 * 60 * 1000, force = false, init } = {}) {
  const key = url + (init?.body || '');
  const hit = cache.get(key);
  if (hit && !force && Date.now() - hit.at < ttl) return hit.p;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  const p = fetch(url, { ...init, signal: ctl.signal }).then(async r => {
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }).finally(() => clearTimeout(timer));
  cache.set(key, { at: Date.now(), p });
  p.catch(() => cache.delete(key));
  if (cache.size > 150) cache.delete(cache.keys().next().value);
  return p;
}
const qs = o => Object.entries(o).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
const errText = e => e?.status === 429 ? t('errRate') : t('errLoad');
let busy = 0;
const loading = on => { busy += on ? 1 : -1; $('loader').hidden = busy <= 0; };
let toastTimer;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 4500); }

/* ---------- 4. Vaqt mintaqasi va birliklar ---------- */
const dtfCache = {};
function parts(ms, tz) {
  const f = dtfCache[tz] ||= new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const o = {};
  for (const p of f.formatToParts(ms)) if (p.type !== 'literal') o[p.type] = +p.value;
  o.hour %= 24;
  return o;
}
const pad = n => String(n).padStart(2, '0');
const offsetMs = (ms, tz) => { const p = parts(ms, tz); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; };
const isoDay = (ms, tz) => { const p = parts(ms, tz); return `${p.year}-${pad(p.month)}-${pad(p.day)}`; };
const hm = (ms, tz) => { const p = parts(ms, tz); return pad(p.hour) + ':' + pad(p.minute); };
const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
function niceDate(iso, { year = false, weekday = true } = {}) {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = WEEKDAYS[S.lang].split(',')[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const mon = MONTHS[S.lang].split(',')[m - 1];
  const core = S.lang === 'uz' ? `${d}-${mon}` : `${d} ${mon}`;
  return (weekday ? wd + ', ' : '') + core + (year ? ' ' + y : '');
}
/* Mahalliy devor soati → UTC. Yozgi vaqt bo'shlig'ida null qaytaradi. */
function zonedToUtc(iso, hour, minute, tz) {
  const [y, m, d] = iso.split('-').map(Number);
  const wall = Date.UTC(y, m - 1, d, hour, minute);
  for (const probe of [wall - 36e5 * 24, wall, wall + 36e5 * 24]) {
    const c = wall - offsetMs(probe, tz);
    const p = parts(c, tz);
    if (p.day === d && p.hour === hour && p.minute === minute) return c;
  }
  return null;
}
const utcLabel = (tz) => { const m = Math.round(offsetMs(Date.now(), tz) / 6e4); return 'UTC' + (m < 0 ? '−' : '+') + pad(Math.floor(Math.abs(m) / 60)) + ':' + pad(Math.abs(m) % 60); };

const deg = c => num(c) ? Math.round(S.temp === 'F' ? c * 9 / 5 + 32 : c) + '°' : '—';
const spd = k => num(k) ? Math.round(S.speed === 'mph' ? k * 0.621371 : k) + (S.speed === 'mph' ? ' mph' : ' km/h') : '—';
const pct = v => num(v) ? Math.round(v) + '%' : '—';
const val = (v, unit = '', digits = 0) => num(v) ? v.toFixed(digits) + unit : '—';
const dist = m => !num(m) ? '—' : S.speed === 'mph' ? (m / 1609.34).toFixed(1) + ' mi' : (m / 1000).toFixed(1) + ' km';
const compass = d => num(d) ? ['N','NE','E','SE','S','SW','W','NW'][Math.round(d / 45) % 8] : '—';
const arrow = d => num(d) ? `<span class="arrow" style="transform:rotate(${(d + 180) % 360}deg)">↑</span>` : '';
const windText = (s, d) => `${spd(s)} ${compass(d)} ${arrow(d)}`;
const wmo = code => WMO[code] ? { group: WMO[code][0], text: WMO[code][li() + 1] } : { group: 'cloudy', text: t('noData') };

let regionNames = {};
/* Ayrim brauzerlarda o'zbekcha davlat nomlari yo'q — ko'p ishlatiladiganlari uchun zaxira */
const UZ_NAMES = { UZ:'O‘zbekiston', GB:'Buyuk Britaniya', US:'AQSH', JP:'Yaponiya', TR:'Turkiya', AE:'BAA', RU:'Rossiya', KZ:'Qozog‘iston', KG:'Qirg‘iziston', TJ:'Tojikiston', TM:'Turkmaniston', AF:'Afg‘oniston', CN:'Xitoy', IN:'Hindiston', FR:'Fransiya', DE:'Germaniya', IT:'Italiya', ES:'Ispaniya', CA:'Kanada', AU:'Avstraliya', EG:'Misr', SA:'Saudiya Arabistoni', KR:'Janubiy Koreya', BR:'Braziliya', PK:'Pokiston', IR:'Eron', AZ:'Ozarbayjon', UA:'Ukraina', PL:'Polsha', NL:'Niderlandiya' };
function countryName(code) {
  if (!code) return '';
  if (S.lang === 'uz' && UZ_NAMES[code]) return UZ_NAMES[code];
  try {
    regionNames[S.lang] ||= new Intl.DisplayNames([S.lang, 'en'], { type: 'region' });
    return regionNames[S.lang].of(code);
  } catch { return code; }
}
const enCountry = code => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code); } catch { return code; } };
const flag = code => !/Windows/.test(navigator.userAgent) && code && code.length === 2 ? String.fromCodePoint(...[...code.toUpperCase()].map(c => 127397 + c.charCodeAt(0))) : '';
const subLine = p => [p.admin1 !== p.name ? p.admin1 : '', countryName(p.country_code) || p.country].filter(Boolean).join(', ');
const placeName = p => p.mine ? (p.name || t('myPlaceName')) : p.point && !p.name ? t('point') : p.name;
const pid = p => p.latitude.toFixed(2) + ',' + p.longitude.toFixed(2);
const slim = p => ({ name: p.name, admin1: p.admin1, admin2: p.admin2, country: p.country, country_code: p.country_code, latitude: p.latitude, longitude: p.longitude, timezone: p.timezone, mine: p.mine, point: p.point });
const tzOf = () => S.data?.timezone || S.place.timezone || 'UTC';

/* SVG ikonalar */
function icon(code, isDay = true) {
  const g = WMO[code]?.[0];
  if (!g) return '<svg viewBox="0 0 64 64" aria-hidden="true"><text x="32" y="40" text-anchor="middle" fill="currentColor" font-size="26">—</text></svg>';
  const sun = (x, y, r) => isDay
    ? `<g stroke="#ffbe3d" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a => `<line x1="${x}" y1="${y - r - 4}" x2="${x}" y2="${y - r - 8}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffc94a"/>`
    : `<path transform="translate(${x - 32} ${y - 32})" d="M38 20a14 14 0 1 0 8 22 17 17 0 0 1-8-22z" fill="#ffe8a3"/>`;
  const cloud = (fill, dy = 0) => `<path transform="translate(0 ${dy})" d="M18 46a11 11 0 0 1 1-22 15 15 0 0 1 28 4 9 9 0 0 1-1 18z" fill="${fill}"/>`;
  const drops = (color, len) => [22, 33, 44].map(x => `<line x1="${x}" y1="49" x2="${x - 3}" y2="${49 + len}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`).join('');
  const body = {
    clear: sun(32, 32, 13),
    partly: sun(41, 22, 10) + cloud('#dbe7f7', 6),
    cloudy: cloud('#9fb2cc', -6) + cloud('#dbe7f7', 6),
    fog: cloud('#c3cfde', -8) + [46, 53, 60].map(y => `<line x1="14" y1="${y}" x2="50" y2="${y}" stroke="#b8c6da" stroke-width="3" stroke-linecap="round"/>`).join(''),
    drizzle: cloud('#c9d8ee', -4) + drops('#4da3ff', 5),
    rain: cloud('#a9bcd8', -4) + drops('#3d8bff', 11),
    snow: cloud('#d5e2f4', -4) + [[21,51],[33,58],[45,51]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#bfe3ff" stroke="#5aa8e8"/>`).join(''),
    storm: cloud('#8795b3', -6) + '<path d="M33 38l-9 14h7l-3 11 13-16h-7l4-9z" fill="#ffd23f"/>'
  }[g];
  return `<svg viewBox="0 0 64 64" role="img" aria-label="${esc(wmo(code).text)}">${body}</svg>`;
}

/* ---------- 5. Qidiruv va joylashuv ---------- */
async function geocode(query, { countryCode, count = 10 } = {}) {
  const raw = query.trim().replace(/\s+/g, ' ');
  const [first, ...rest] = raw.split(/\s*(?:,|—| - )\s*/);
  const names = [...new Set([ALIASES[first.toLowerCase()], first].filter(Boolean))];
  const lang = S.lang === 'uz' ? 'en' : S.lang;
  const run = name => getJSON(API.geo + '?' + qs({ name, count: rest.length ? 50 : count, language: lang, format: 'json', ...(countryCode ? { countryCode } : {}) }), { ttl: 36e5 });
  let out = [];
  for (const n of names) {
    out = (await run(n)).results || [];
    if (out.length) break;
  }
  if (rest.length) { // "London, Kanada" kabi aniqlashtirish
    const want = norm(rest.join(' '));
    const f = out.filter(r => [r.admin1, r.country, countryName(r.country_code), enCountry(r.country_code)].some(x => x && norm(x).includes(want)));
    if (f.length) out = f;
  }
  return out.slice(0, count);
}
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\b(region|province|state|oblast|viloyati|district|governorate|prefecture|county|department)\b/g, '').replace(/[^a-zЀ-ӿ0-9]/g, '');
const placeOption = p => `${flag(p.country_code)} <b>${esc(p.name)}</b> — ${esc(countryName(p.country_code) || p.country)}<small>${esc([p.admin1, p.admin2].filter(Boolean).join(', '))} ${esc(p.country_code || '')}${p.population ? ' · ' + p.population.toLocaleString('en-US') : ''}</small>`;

function autocomplete(input, list, onPick) {
  let items = [], active = -1, timer, token = 0;
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); };
  const open = () => { list.hidden = false; input.setAttribute('aria-expanded', 'true'); };
  const paint = () => [...list.children].forEach((el, i) => el.setAttribute('aria-selected', i === active));
  const pick = i => { const p = items[i]; if (!p) return; token++; input.value = ''; close(); input.blur(); onPick(p); };
  async function search() {
    const q = input.value.trim(), my = ++token;
    if (q.length < 2) { items = []; return close(); }
    list.innerHTML = `<li>${t('loading')}</li>`; open();
    try {
      const res = await geocode(q);
      if (my !== token) return;
      items = res; active = res.length ? 0 : -1;
      list.innerHTML = res.length ? res.map(p => `<li role="option">${placeOption(p)}</li>`).join('') : `<li>${t('noResults')}</li>`;
      paint();
    } catch (e) { if (my === token) { items = []; list.innerHTML = `<li>${esc(errText(e))}</li>`; } }
  }
  input.addEventListener('input', () => { clearTimeout(timer); items = []; token++; timer = setTimeout(search, 300); });
  input.addEventListener('keydown', async e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; paint(); list.children[active].scrollIntoView({ block: 'nearest' }); } }
    else if (e.key === 'Enter') { e.preventDefault(); if (!items.length) { clearTimeout(timer); await search(); } pick(Math.max(active, 0)); }
    else if (e.key === 'Escape') close();
  });
  list.addEventListener('pointerdown', e => e.preventDefault());
  list.addEventListener('click', e => { const el = e.target.closest('li'); if (el) pick([...list.children].indexOf(el)); });
  input.addEventListener('blur', () => setTimeout(close, 150));
}

function selectPlace(place, { remember = true } = {}) {
  S.place = slim(place);
  Object.assign(S, { data: null, cons: {}, air: null, moon: null, month: null, nws: null, day: null, plan: null, cal: null, fetchedAt: 0 });
  S.pick = { offset: 0 };
  $('planResult').innerHTML = ''; $('planChoices').innerHTML = '';
  store.set('place', S.place);
  if (remember && !S.place.mine) {
    S.recent = [S.place, ...S.recent.filter(p => pid(p) !== pid(S.place))].slice(0, 8);
    store.set('recent', S.recent);
  }
  renderLists();
  const saved = store.get('last.' + pid(S.place));
  if (saved) { S.data = saved.data; S.fetchedAt = saved.at; }
  renderAll();
  if (map) { map.setView([S.place.latitude, S.place.longitude], Math.max(map.getZoom(), 5)); placeMarker(); }
  return loadWeather();
}

function useMyLocation() {
  if (!navigator.geolocation) return toast(t('geoDenied'));
  loading(true);
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude, longitude } = pos.coords;
    const place = { latitude, longitude, mine: true, name: '' };
    try { // faqat foydalanuvchining o'z joriy koordinatasi uchun
      const r = await getJSON(API.myPlace + '?' + qs({ latitude, longitude, localityLanguage: S.lang === 'uz' ? 'en' : S.lang }), { ttl: 0 });
      Object.assign(place, { name: r.city || r.locality || '', admin1: r.principalSubdivision, country_code: r.countryCode });
    } catch { /* nom topilmasa ham ob-havo ko'rsatiladi */ }
    loading(false);
    selectPlace(place, { remember: false });
  }, () => { loading(false); toast(t('geoDenied')); }, { timeout: 12000, maximumAge: 300000 });
}

/* ---------- 6. Prognoz ---------- */
const CUR = 'snowfall,temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility,uv_index';
const HOUR = 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,snowfall,weather_code,cloud_cover,pressure_msl,visibility,uv_index,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day';
const DAY = 'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant';
const base = p => ({ latitude: p.latitude.toFixed(4), longitude: p.longitude.toFixed(4), timezone: p.timezone || 'auto', timeformat: 'unixtime' });

async function loadWeather(force = false) {
  const my = ++S.seq, place = S.place;
  loading(true); $('status').hidden = true;
  try {
    const data = await getJSON(API.forecast + '?' + qs({ ...base(place), forecast_days: HOURLY_DAYS, current: CUR, hourly: HOUR, daily: DAY }), { force });
    if (my !== S.seq) return;
    if (!data.current || !data.hourly || !data.daily) throw new Error('bad payload');
    S.data = data; S.fetchedAt = Date.now();
    if (!place.timezone) { place.timezone = data.timezone; store.set('place', place); }
    store.set('last.' + pid(place), { at: S.fetchedAt, data });
    pruneSaved(pid(place));
    renderAll();
    loadExtras(my, force);
  } catch (e) {
    if (my !== S.seq) return;
    showStatus(e);
    renderAll();
    loadExtras(my, force);
  } finally { loading(false); }
}
function pruneSaved(keep) {
  const list = [keep, ...store.get('savedKeys', []).filter(k => k !== keep)];
  list.slice(6).forEach(k => { try { localStorage.removeItem('gwp.last.' + k); } catch { /* ahamiyatsiz */ } });
  store.set('savedKeys', list.slice(0, 6));
}
function showStatus(e) {
  $('statusText').textContent = errText(e) + (S.data ? ` ${t('stale')} ${stamp(S.fetchedAt)}` : '');
  $('status').hidden = false;
}
const stamp = ms => { const tz = tzOf(); return `${niceDate(isoDay(ms, tz), { weekday: false })}, ${hm(ms, tz)}`; };

/* Soatlik massivdan berilgan UTC vaqtni o'z ichiga olgan indeks */
function hourIndex(ms) {
  const times = S.data?.hourly.time;
  if (!times) return -1;
  const s = ms / 1000;
  for (let i = 0; i < times.length; i++) if (s >= times[i] && s < times[i] + 3600) return i;
  return -1;
}
const H = (key, i) => S.data.hourly[key]?.[i];
const D = (key, i) => S.data.daily[key]?.[i];
/* unixtime kunlik qiymat: kunning o'rtasiga surib mahalliy sanani olamiz (DST xavfsiz) */
const dailyDate = i => isoDay((S.data.daily.time[i] + 43200) * 1000, tzOf());
const todayIso = () => isoDay(Date.now(), tzOf());
const todayIndex = () => S.data ? S.data.daily.time.findIndex((_, i) => dailyDate(i) === todayIso()) : -1;
const timeOrDash = s => num(s) && s > 0 ? hm(s * 1000, tzOf()) : '—';

function renderAll() {
  renderHero(); renderMetrics(); renderOffsets(); renderStrip(); renderPicked(); renderCharts();
  renderWeek(); renderCalendar(); renderPlan(); renderSun(); renderUv(); renderAir(); renderAlerts(); renderMonth();
  updateSky();
}

/* Bosh kartochka soatlik bo'limdagi "Hozir" bilan bir xil soat qiymatini ko'rsatadi.
   Soatlik qiymat topilmasa, API ning "current" qiymati ishlatiladi. */
/* Hozirgi holat: bir nechta modelning medianasi (bitta modelning xatosi kamayadi).
   "Yomg'ir/qor" faqat modellarning ko'pchiligi hozir yog'in bor desa ko'rsatiladi. */
const CONS_MODELS = { ecmwf_ifs025: 'ECMWF', gfs_seamless: 'GFS', icon_seamless: 'ICON' };
const median = a => { const v = a.filter(num).sort((x, y) => x - y); if (!v.length) return null; const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
function effectiveCode(code, precip, cloud) {
  const g = WMO[code]?.[0];
  if (['drizzle', 'rain', 'snow', 'storm'].includes(g) && num(precip) && precip < 0.1)
    return !num(cloud) ? 3 : cloud < 15 ? 0 : cloud < 40 ? 1 : cloud < 75 ? 2 : 3;
  return code;
}
function nowValues() {
  const c = S.data?.current;
  if (!c) return null;
  const cons = Object.values(S.cons);
  const pick = k => [c[k], ...cons.map(x => x[k])];
  return { temp: median(pick('temperature_2m')) ?? c.temperature_2m, feels: median(pick('apparent_temperature')) ?? c.apparent_temperature,
    code: effectiveCode(c.weather_code, median(pick('precipitation')), median(pick('cloud_cover'))), isDay: c.is_day, time: c.time };
}
function loadConsensus(place, alive, force) {
  for (const model of Object.keys(CONS_MODELS)) {
    getJSON(API.forecast + '?' + qs({ ...base(place), models: model, current: 'temperature_2m,apparent_temperature,precipitation,cloud_cover' }), { force })
      .then(r => { if (alive() && num(r.current?.temperature_2m)) { S.cons[model] = r.current; renderHero(); renderMetrics(); renderStrip(); renderPicked(); updateSky(); } })
      .catch(() => { /* model javob bermasa, qolganlari bilan hisoblanadi */ });
  }
}
function renderHero() {
  const p = S.place, c = S.data?.current;
  $('placeName').textContent = `${flag(p.country_code)} ${placeName(p)}`.trim();
  $('placeSub').textContent = subLine(p) || `${p.latitude.toFixed(3)}, ${p.longitude.toFixed(3)}`;
  const v = nowValues();
  $('nowIcon').innerHTML = v ? icon(v.code, !!v.isDay) : '';
  /* Katta raqam — HOZIRGI harorat (boshqa ob-havo saytlari kabi); bugungi max/min pastda alohida */
  const di = todayIndex();
  $('bigLabel').textContent = v ? `${t('bigLabel')} · ${t('dataTime', { t: hm(v.time * 1000, tzOf()) })}` : '';
  $('nowTemp').textContent = v ? deg(v.temp) : '—';
  $('nowText').textContent = v ? wmo(v.code).text : '';
  $('nowFeels').textContent = v ? `${t('feels')}: ${deg(v.feels)}` + (di >= 0 ? ` · ${t('todayRange', { hi: deg(D('temperature_2m_max', di)), lo: deg(D('temperature_2m_min', di)) })}` : '') : '';
  const hi = hourIndex(Date.now());
  let out = '';
  if (S.data && hi >= 0) {
    const idx = Array.from({ length: 6 }, (_, k) => hi + k).filter(k => k < S.data.hourly.time.length);
    const pm = Math.max(...idx.map(k => H('precipitation_probability', k)).filter(num), -1), mm = idx.map(k => H('precipitation', k)).filter(num).reduce((a, b) => a + b, 0);
    if (pm >= 0) out = pm >= 30 || mm >= 0.2 ? t('outRain', { p: pct(pm), mm: mm.toFixed(1) }) : t('outDry');
  }
  $('nowOutlook').textContent = out;
  const cons = Object.keys(CONS_MODELS).filter(k => S.cons[k]);
  $('nowSources').textContent = v && cons.length ? t('consLine', { list: ['Open-Meteo ' + deg(c.temperature_2m), ...cons.map(k => `${CONS_MODELS[k]} ${deg(S.cons[k].temperature_2m)}`)].join(' · '), avg: deg(v.temp) }) : '';
  $('consNote').textContent = v && cons.length ? t('consNote') : '';
  $('updatedAt').textContent = S.fetchedAt ? `${t('updated')} ${stamp(S.fetchedAt)}` : '';
  const fav = S.favs.some(f => pid(f) === pid(p));
  $('favBtn').textContent = fav ? '★' : '☆';
  $('favBtn').setAttribute('aria-pressed', fav);
  const ti = todayIndex();
  $('quickDays').innerHTML = ti < 0 ? '' : [[ti, 'today'], [ti + 1, 'tomorrow']].map(([i, k]) =>
    `<button type="button" class="day" data-day="${i}"><strong>${t(k)}</strong>${icon(D('weather_code', i))}<b>${deg(D('temperature_2m_max', i))} / ${deg(D('temperature_2m_min', i))}</b><span>${esc(wmo(D('weather_code', i)).text)} · 💧${pct(D('precipitation_probability_max', i))}</span></button>`).join('');
  tick();
}
function tick() {
  const tz = S.data?.timezone || S.place.timezone;
  if (!tz) { $('tzDiff').hidden = true; $('localTime').textContent = '--:--'; $('localDate').textContent = ''; $('tzInfo').textContent = ''; return; }
  const p = parts(Date.now(), tz);
  $('localTime').textContent = `${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;
  $('localDate').textContent = niceDate(isoDay(Date.now(), tz), { year: true });
  $('tzInfo').textContent = `${tz} · ${utcLabel(tz)}`;
  const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone, now = Date.now();
  const diff = Math.round((offsetMs(now, tz) - offsetMs(now, deviceTz)) / 6e4) / 60;
  $('tzDiff').hidden = !diff;
  if (diff) $('tzDiff').textContent = t('tzDiff', { place: placeName(S.place), device: hm(now, deviceTz), diff: (diff > 0 ? '+' : '−') + Math.abs(diff) });
}

function renderMetrics() {
  const c = S.data?.current;
  if (!c) { $('metrics').innerHTML = `<div class="metric">${busy ? t('loading') : t('noData')}</div>`; return; }
  const i = hourIndex(Date.now()), ti = todayIndex();
  const items = [
    [t('feels'), deg(nowValues().feels)],
    [t('wind'), windText(c.wind_speed_10m, c.wind_direction_10m), `${t('gusts')}: ${spd(c.wind_gusts_10m)}`],
    [t('humidity'), pct(c.relative_humidity_2m)],
    [t('pressure'), val(c.pressure_msl, ' hPa'), num(c.pressure_msl) ? val(c.pressure_msl * 0.750062, ' mmHg') : ''],
    [t('visibility'), dist(c.visibility)],
    [t('uv'), val(c.uv_index, '', 1), uvLevel(c.uv_index)],
    [t('clouds'), pct(c.cloud_cover)],
    [t('rainProb'), pct(i >= 0 ? H('precipitation_probability', i) : null), `${t('precip')}: ${val(c.precipitation, ' mm', 1)}`],
    [t('sunrise'), timeOrDash(ti >= 0 ? D('sunrise', ti) : null)],
    [t('sunset'), timeOrDash(ti >= 0 ? D('sunset', ti) : null)],
    [t('moonrise'), moonValue('moonrise')],
    [t('moonset'), moonValue('moonset')]
  ];
  $('metrics').innerHTML = items.map(([k, v, s]) => `<div class="metric"><span>${k}</span><strong>${v}</strong>${s ? `<small>${s}</small>` : ''}</div>`).join('');
}
function moonValue(key) {
  const m = S.moon?.daily;
  if (!m) return '—';
  const i = m.time.findIndex(s => isoDay((s + 43200) * 1000, tzOf()) === todayIso());
  const v = m[key]?.[i];
  return typeof v === 'number' ? timeOrDash(v) : '—';
}

const OFFSETS = [0, 1, 2, 3, 6, 12, 24];
function renderOffsets() {
  $('offsets').innerHTML = OFFSETS.map(n => `<button type="button" data-o="${n}" class="${S.pick.offset === n ? 'on' : ''}">${n ? t('inHours', { n }) : t('now')}</button>`).join('');
}
const pickedMs = () => S.pick.time ? S.pick.time * 1000 : Date.now() + S.pick.offset * 36e5;
function hourDetail(i, o = null) {
  const tz = tzOf(), ms = (o ? o.time : S.data.hourly.time[i]) * 1000;
  const cells = [
    [t('temperature'), deg(o ? o.temp : H('temperature_2m', i))], [t('feels'), deg(o ? o.feels : H('apparent_temperature', i))],
    [t('rainProb'), pct(H('precipitation_probability', i))], [t('precip'), val(H('precipitation', i), ' mm', 1)],
    [t('wind'), windText(H('wind_speed_10m', i), H('wind_direction_10m', i))], [t('humidity'), pct(H('relative_humidity_2m', i))],
    [t('clouds'), pct(H('cloud_cover', i))], [t('pressure'), val(H('pressure_msl', i), ' hPa')],
    [t('visibility'), dist(H('visibility', i))], [t('uv'), val(H('uv_index', i), '', 1)]
  ];
  return `<h3>${niceDate(isoDay(ms, tz), { year: true })}, ${hm(ms, tz)} — ${esc(placeName(S.place))} (${esc(tz)})</h3>
    <div class="picked-grid">${icon(o ? o.code : H('weather_code', i), !!(o ? o.isDay : H('is_day', i)))}<div><b>${esc(wmo(o ? o.code : H('weather_code', i)).text)}</b></div>${cells.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
}
function renderPicked() {
  const i = S.data ? hourIndex(pickedMs()) : -1;
  $('picked').innerHTML = i >= 0 ? hourDetail(i, S.pick.offset === 0 && !S.pick.time ? nowValues() : null) : '';
  document.querySelectorAll('#strip .hour').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
}
function renderStrip() {
  const start = hourIndex(Date.now());
  if (!S.data || start < 0) { $('strip').innerHTML = `<p class="muted">${t('noData')}</p>`; return; }
  const tz = tzOf();
  let html = '';
  const nv = nowValues();
  for (let i = start; i < Math.min(start + 48, S.data.hourly.time.length); i++) {
    const ms = S.data.hourly.time[i] * 1000, h = hm(ms, tz), cur = i === start && nv;
    const temp = cur ? nv.temp : H('temperature_2m', i), feel = cur ? nv.feels : H('apparent_temperature', i);
    html += `<button type="button" class="hour" data-i="${i}"><span>${cur ? t('now') : h === '00:00' ? niceDate(isoDay(ms, tz), { weekday: false }) : h}</span>${icon(cur ? nv.code : H('weather_code', i), !!(cur ? nv.isDay : H('is_day', i)))}<b>${deg(temp)}</b>
      <span>${t('feels')} ${deg(feel)}</span><span>💧 ${pct(H('precipitation_probability', i))}</span><span>💨 ${spd(H('wind_speed_10m', i))}</span><span>RH ${pct(H('relative_humidity_2m', i))}</span></button>`;
  }
  $('strip').innerHTML = html;
}

/* Yengil SVG grafik: ustiga olib borilganda qiymat ko'rsatadi */
function chart(el, labels, series, { bars = false, min, max, fmt }) {
  const all = series.flatMap(s => s.values).filter(num);
  if (!all.length) { el.innerHTML = `<p class="muted">${t('noData')}</p>`; return; }
  const W = Math.max(el.clientWidth, 280), Hh = el.clientHeight || 200, L = 38, B = 20, TOP = 10;
  let lo = min ?? Math.floor(Math.min(...all) - 1), hi = max ?? Math.ceil(Math.max(...all) + 1);
  if (hi === lo) hi++;
  const n = labels.length;
  const x = i => L + (W - L - 6) * (bars ? (i + .5) / n : i / Math.max(n - 1, 1));
  const y = v => TOP + (Hh - B - TOP) * (1 - (v - lo) / (hi - lo));
  let svg = '';
  for (let g = 0; g <= 3; g++) { const v = lo + (hi - lo) * g / 3; svg += `<line class="grid" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v) + 4}">${Math.round(v)}</text>`; }
  const step = Math.ceil(n / Math.max(Math.floor(W / 70), 1));
  for (let i = 0; i < n; i += step) svg += `<text x="${x(i)}" y="${Hh - 4}" text-anchor="middle">${esc(labels[i].short)}</text>`;
  for (const s of series) {
    if (bars) s.values.forEach((v, i) => { if (num(v)) svg += `<rect x="${x(i) - (W - L) / n * .35}" y="${y(v)}" width="${(W - L) / n * .7}" height="${Math.max(y(lo) - y(v), 0)}" rx="2" fill="${s.color}"/>`; });
    else {
      let d = '', pen = false;
      s.values.forEach((v, i) => { if (!num(v)) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; });
      svg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/>`;
    }
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}">${svg}<line class="grid cursor" y1="${TOP}" y2="${Hh - B}" x1="-9" x2="-9"/></svg><div class="tip" hidden></div>`;
  const tip = el.querySelector('.tip'), cur = el.querySelector('.cursor');
  el.onpointermove = el.onpointerdown = e => {
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
    const i = Math.max(0, Math.min(n - 1, Math.round(bars ? (px - L) / (W - L - 6) * n - .5 : (px - L) / (W - L - 6) * (n - 1))));
    cur.setAttribute('x1', x(i)); cur.setAttribute('x2', x(i));
    tip.innerHTML = `${esc(labels[i].full)}<br>${series.map(s => `${esc(s.name)}: <b>${fmt(s.values[i])}</b>`).join('<br>')}`;
    tip.hidden = false;
    tip.style.left = Math.min(Math.max(x(i) / W * r.width - tip.offsetWidth / 2, 0), r.width - tip.offsetWidth) + 'px';
  };
  el.onpointerleave = () => { tip.hidden = true; cur.setAttribute('x1', -9); cur.setAttribute('x2', -9); };
}
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const toUnit = c => num(c) ? (S.temp === 'F' ? c * 9 / 5 + 32 : c) : null;
function renderCharts() {
  const start = hourIndex(Date.now());
  if (!S.data || start < 0) { $('tempChart').innerHTML = $('rainChart').innerHTML = ''; return; }
  const tz = tzOf(), end = Math.min(start + S.chartHours, S.data.hourly.time.length);
  const idx = Array.from({ length: end - start }, (_, k) => start + k);
  const labels = idx.map(i => { const ms = S.data.hourly.time[i] * 1000, d = isoDay(ms, tz); return { short: S.chartHours > 48 ? +d.slice(8) + '.' + d.slice(5, 7) : hm(ms, tz), full: niceDate(d) + ' ' + hm(ms, tz) }; });
  const f = v => num(v) ? Math.round(v) + '°' + S.temp : '—';
  chart($('tempChart'), labels, [
    { name: t('temperature'), color: cssVar('--c1'), values: idx.map(i => toUnit(H('temperature_2m', i))) },
    { name: t('feels'), color: cssVar('--c2'), dash: true, values: idx.map(i => toUnit(H('apparent_temperature', i))) }
  ], { fmt: f });
  chart($('rainChart'), labels, [{ name: t('rainProb'), color: cssVar('--c3'), values: idx.map(i => H('precipitation_probability', i)) }], { bars: true, min: 0, max: 100, fmt: pct });
}

function dayHumidity(i) {
  const d = dailyDate(i), tz = tzOf();
  const v = S.data.hourly.time.map((s, k) => isoDay(s * 1000, tz) === d ? H('relative_humidity_2m', k) : null).filter(num);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}
function renderWeek() {
  const ti = todayIndex();
  if (ti < 0) { $('weekCards').innerHTML = `<p class="muted">${t('noData')}</p>`; $('dayDetail').hidden = true; return; }
  $('weekCards').innerHTML = Array.from({ length: 7 }, (_, k) => ti + k).filter(i => i < S.data.daily.time.length).map(i =>
    `<button type="button" class="day ${S.day === i ? 'on' : ''}" data-day="${i}" aria-expanded="${S.day === i}"><strong>${niceDate(dailyDate(i))}</strong>${icon(D('weather_code', i))}<div><b>${deg(D('temperature_2m_max', i))}</b> / ${deg(D('temperature_2m_min', i))}</div>
     <span>${esc(wmo(D('weather_code', i)).text)}</span><span>💧 ${pct(D('precipitation_probability_max', i))}</span><span>💨 ${spd(D('wind_speed_10m_max', i))}</span><span>RH ${pct(dayHumidity(i))}</span></button>`).join('');
  renderDayDetail();
}
function renderDayDetail() {
  const box = $('dayDetail'), i = S.day;
  if (i == null || !S.data || i >= S.data.daily.time.length) { box.hidden = true; return; }
  const d = dailyDate(i), tz = tzOf(), len = D('sunset', i) - D('sunrise', i);
  const cells = [
    [t('maxT'), deg(D('temperature_2m_max', i))], [t('minT'), deg(D('temperature_2m_min', i))],
    [t('feels'), `${deg(D('apparent_temperature_max', i))} / ${deg(D('apparent_temperature_min', i))}`], [t('rainProb'), pct(D('precipitation_probability_max', i))],
    [t('precip'), val(D('precipitation_sum', i), ' mm', 1)], [t('wind'), windText(D('wind_speed_10m_max', i), D('wind_direction_10m_dominant', i))],
    [t('gusts'), spd(D('wind_gusts_10m_max', i))], [t('humidity'), pct(dayHumidity(i))], [t('uv'), val(D('uv_index_max', i), '', 1)],
    [t('sunrise'), timeOrDash(D('sunrise', i))], [t('sunset'), timeOrDash(D('sunset', i))], [t('daylight'), num(len) && len > 0 ? `${Math.floor(len / 3600)}h ${Math.round(len % 3600 / 60)}m` : '—']
  ];
  const rows = S.data.hourly.time.map((s, k) => [s, k]).filter(([s]) => isoDay(s * 1000, tz) === d);
  box.innerHTML = `<h3>${niceDate(d, { year: true })} — ${esc(wmo(D('weather_code', i)).text)}</h3><div class="picked-grid">${cells.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    <h3 style="margin-top:1rem">${t('dayHours')}</h3><div class="table-wrap"><table><tr><th>${t('time')}</th><th></th><th>${t('temperature')}</th><th>${t('feels')}</th><th>${t('rainProb')}</th><th>${t('wind')}</th><th>${t('humidity')}</th></tr>
    ${rows.map(([s, k]) => `<tr><td>${hm(s * 1000, tz)}</td><td>${esc(wmo(H('weather_code', k)).text)}</td><td>${deg(H('temperature_2m', k))}</td><td>${deg(H('apparent_temperature', k))}</td><td>${pct(H('precipitation_probability', k))}</td><td>${spd(H('wind_speed_10m', k))}</td><td>${pct(H('relative_humidity_2m', k))}</td></tr>`).join('')}</table></div>`;
  box.hidden = false;
}
function openDay(i) {
  S.day = S.day === i ? null : i;
  renderWeek();
  if (S.day != null) $('dayDetail').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* 30 kunlik ansambl ko'rinishi */
function quantile(a, q) { const s = [...a].sort((x, y) => x - y), p = (s.length - 1) * q, l = Math.floor(p); return s[l] + (s[Math.ceil(p)] - s[l]) * (p - l); }
async function loadMonth() {
  const place = S.place, my = S.seq;
  if (S.month && !S.month.error) return;
  if (S.month?.loading) return;
  S.month = { loading: true }; renderMonth();
  try {
    const r = await getJSON(API.ensemble + '?' + qs({ ...base(place), models: 'ncep_gefs05', forecast_days: OUTLOOK_DAYS, daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum' }), { ttl: 3 * 36e5 });
    if (my !== S.seq && pid(place) !== pid(S.place)) return;
    const members = (name, i) => Object.keys(r.daily).filter(k => k === name || k.startsWith(name + '_member')).map(k => r.daily[k][i]).filter(num);
    const tz = r.timezone || tzOf();
    S.month = { days: r.daily.time.map((s, i) => {
      const hi = members('temperature_2m_max', i), lo = members('temperature_2m_min', i), pr = members('precipitation_sum', i);
      if (!hi.length || !lo.length) return null;
      return { date: isoDay((s + 43200) * 1000, tz), hi: quantile(hi, .5), hi10: quantile(hi, .1), hi90: quantile(hi, .9), lo: quantile(lo, .5), lo10: quantile(lo, .1), lo90: quantile(lo, .9), wet: pr.length ? pr.filter(v => v >= 1).length / pr.length * 100 : null, n: hi.length };
    }).filter(Boolean) };
    if (!S.month.days.length) throw new Error('empty');
  } catch (e) {
    if (pid(place) !== pid(S.place)) return;
    S.month = { error: errText(e) };
  }
  renderMonth(); renderPlan();
}
function confidence(lead, spread) {
  if (lead <= 6 && spread <= 5) return t('high');
  if (lead <= 13 && spread <= 8) return t('mid');
  return t('low');
}
function renderMonth() {
  const box = $('monthBody'), m = S.month;
  if (!m) { box.innerHTML = `<button type="button" class="btn" data-act="month">${t('monthTitle')}</button>`; return; }
  if (m.loading) { box.innerHTML = `<span class="spin"></span> ${t('loading')}`; return; }
  if (m.error) { box.innerHTML = `<p>${esc(m.error)}</p><button type="button" class="btn" data-act="month">${t('retry')}</button>`; return; }
  const today = todayIso();
  const days = m.days.filter(d => d.date >= today).slice(0, 30);
  box.innerHTML = `<div class="table-wrap" style="max-height:460px;overflow:auto"><table><tr><th>${t('date')}</th><th>${t('maxT')}</th><th>${t('range')}</th><th>${t('minT')}</th><th>${t('range')}</th><th>${t('wetShare')}</th><th>${t('confidence')}</th></tr>
    ${days.map(d => `<tr><td>${niceDate(d.date)}</td><td><b>${deg(d.hi)}</b></td><td>${deg(d.hi10)}…${deg(d.hi90)}</td><td><b>${deg(d.lo)}</b></td><td>${deg(d.lo10)}…${deg(d.lo90)}</td><td>${pct(d.wet)}</td><td>${confidence(dayDiff(today, d.date), d.hi90 - d.hi10)}</td></tr>`).join('')}</table></div>`;
}

/* ---------- 7. Kalendar, sana-vaqt, hudud tanlash ---------- */
let calMonth = null; // "YYYY-MM"
function renderCalendar() {
  const today = todayIso();
  calMonth ||= today.slice(0, 7);
  const [y, m] = calMonth.split('-').map(Number);
  const mon = MONTHS[S.lang].split(',')[m - 1];
  $('calTitle').textContent = S.lang === 'ru' ? `${['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'][m - 1]} ${y}` : `${mon[0].toUpperCase() + mon.slice(1)} ${y}`;
  const wd = WEEKDAYS[S.lang].split(',');
  let html = [1,2,3,4,5,6,0].map(i => `<div class="dow">${wd[i]}</div>`).join('');
  html += '<div></div>'.repeat((new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7);
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate(), sel = $('planDate').value;
  for (let d = 1; d <= total; d++) {
    const iso = `${y}-${pad(m)}-${pad(d)}`, diff = dayDiff(today, iso);
    const cls = diff < 0 ? 'out' : diff < HOURLY_DAYS ? 'hourly' : diff < OUTLOOK_DAYS ? 'outlook' : 'out';
    html += `<button type="button" data-date="${iso}" class="${cls}${diff === 0 ? ' today' : ''}${iso === sel ? ' sel' : ''}">${d}</button>`;
  }
  $('calGrid').innerHTML = html;
}
function shiftMonth(n) {
  const [y, m] = calMonth.split('-').map(Number);
  calMonth = new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
  renderCalendar();
}
function runPlan() {
  const date = $('planDate').value, time = $('planTime').value;
  if (!date || !time) return;
  S.plan = { date, time };
  const diff = dayDiff(todayIso(), date);
  if (diff >= HOURLY_DAYS && diff < OUTLOOK_DAYS) loadMonth();
  renderPlan();
}
function renderPlan() {
  const box = $('planResult');
  if (!S.plan) { box.innerHTML = ''; return; }
  const { date, time } = S.plan;
  if (!S.data) { box.innerHTML = `<p>${busy ? t('loading') : t('errLoad')}</p>`; return; }
  const [h, min] = time.split(':').map(Number), tz = tzOf();
  const diff = dayDiff(todayIso(), date);
  const far = () => `<p class="note">${t('tooFar', { date: niceDate(date, { year: true, weekday: false }), h: HOURLY_DAYS, o: OUTLOOK_DAYS })}</p>`;
  if (diff < 0) { box.innerHTML = `<p class="note">${t('past')}</p>`; return; }
  if (diff >= OUTLOOK_DAYS) { box.innerHTML = far(); return; }
  if (diff >= HOURLY_DAYS) {
    const d = S.month?.days?.find(x => x.date === date);
    box.innerHTML = d ? `<p class="note">${t('outlookOnly')}</p><div class="picked-grid"><div><span>${t('date')}</span><b>${niceDate(date, { year: true })}</b></div><div><span>${t('maxT')}</span><b>${deg(d.hi)} (${deg(d.hi10)}…${deg(d.hi90)})</b></div><div><span>${t('minT')}</span><b>${deg(d.lo)} (${deg(d.lo10)}…${deg(d.lo90)})</b></div><div><span>${t('wetShare')}</span><b>${pct(d.wet)}</b></div></div>`
      : S.month?.loading ? `<span class="spin"></span> ${t('loading')}` : S.month?.error ? `<p>${esc(S.month.error)}</p>` : far();
    return;
  }
  const ms = zonedToUtc(date, h, min, tz);
  if (ms === null) { box.innerHTML = `<p class="note">${t('dstGap')}</p>`; return; }
  if (ms < Date.now() - 36e5) { box.innerHTML = `<p class="note">${t('past')}</p>`; return; }
  const i = hourIndex(ms);
  box.innerHTML = i >= 0 ? hourDetail(i) : far();
}

/* Davlat → viloyat → shahar */
let regionData = null;
function fillCountries() {
  const cur = $('selCountry').value;
  const list = COUNTRY_CODES.map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], S.lang));
  $('selCountry').innerHTML = `<option value="">${t('currentCity')}</option>` + list.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');
  $('selCountry').value = cur;
  if (!cur) { resetSelect('selRegion'); resetSelect('selCity'); }
}
function resetSelect(id, items) {
  const el = $(id);
  el.innerHTML = `<option value="">${t('choose')}</option>` + (items || []).map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
  el.disabled = !items?.length;
}
async function onCountry() {
  const code = $('selCountry').value;
  resetSelect('selRegion'); resetSelect('selCity'); $('regionNote').textContent = ''; $('cityText').value = '';
  if (!code) return;
  $('regionNote').textContent = t('loading');
  try {
    regionData ||= (await getJSON(API.regions + '/states', { ttl: 864e5 })).data;
    if ($('selCountry').value !== code) return;
    const c = regionData.find(x => x.iso2 === code) || regionData.find(x => norm(x.name) === norm(enCountry(code)));
    const states = (c?.states || []).map(s => s.name);
    $('selRegion').dataset.country = c?.name || '';
    resetSelect('selRegion', states);
    $('regionNote').textContent = states.length ? '' : t('regionsNone');
  } catch { regionData = null; $('regionNote').textContent = t('regionsFail'); }
}
async function onRegion() {
  const country = $('selRegion').dataset.country, state = $('selRegion').value, code = $('selCountry').value;
  resetSelect('selCity'); $('regionNote').textContent = '';
  if (!state) return;
  $('regionNote').textContent = t('loading');
  const stale = () => $('selRegion').value !== state || $('selCountry').value !== code;
  try {
    let r;
    try { r = await getJSON(`${API.regions}/state/cities/q?${qs({ country, state })}`, { ttl: 864e5 }); if (r.error) throw new Error(r.msg); }
    catch { r = await getJSON(`${API.regions}/state/cities`, { ttl: 864e5, init: { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ country, state }) } }); }
    if (stale()) return;
    const cities = r.data || [];
    resetSelect('selCity', cities);
    $('regionNote').textContent = cities.length ? '' : t('regionsNone');
  } catch { if (!stale()) $('regionNote').textContent = t('regionsFail'); }
}
async function submitPlan(e) {
  e.preventDefault();
  const code = $('selCountry').value, region = $('selRegion').value;
  const typed = $('cityText').value.trim(), city = typed || $('selCity').value || region;
  $('planChoices').innerHTML = '';
  if (!city) {
    if (code) { toast(t('regionsNone')); $('cityText').focus(); return; }
    return runPlan();
  }
  loading(true);
  try {
    let res = await geocode(city, { countryCode: code || undefined, count: 20 });
    if (!res.length && /\s(Region|Province|State)$/i.test(city)) res = await geocode(city.replace(/\s\w+$/, ''), { countryCode: code, count: 20 });
    if (!res.length) { toast(t('noResults')); return; }
    const inRegion = region ? res.filter(r => r.admin1 && (norm(r.admin1).includes(norm(region)) || norm(region).includes(norm(r.admin1)))) : [];
    const matches = inRegion.length ? inRegion : res;
    if (matches.length === 1 || inRegion.length === 1) { await choosePlanPlace(matches[0]); return; }
    // Bir nechta moslik: foydalanuvchi o'zi tanlaydi
    const box = $('planChoices');
    box.innerHTML = `<strong>${t('pickMatch')}</strong>` + matches.slice(0, 8).map((p, i) => `<button type="button" data-choice="${i}">${flag(p.country_code)} ${esc(p.name)}, ${esc([p.admin1, p.admin2, countryName(p.country_code)].filter(Boolean).join(', '))}</button>`).join('');
    box.onclick = ev => { const b = ev.target.closest('[data-choice]'); if (b) choosePlanPlace(matches[+b.dataset.choice]); };
  } catch (err) { toast(errText(err)); }
  finally { loading(false); }
}
async function choosePlanPlace(p) {
  await selectPlace(p);
  runPlan();
}

/* ---------- 8. Xarita ---------- */
let map, marker, overlay, mapLayer = 'none', mapToken = 0, mapTimer, mapVisible = false, gridData = null, radarLayer;
const LAYERS = {
  none: { label: 'lNone' },
  temp: { label: 'lTemp', v: 'temperature_2m', stops: [[-30,'#8b5cf6'],[-15,'#3b82f6'],[0,'#67e8f9'],[10,'#4ade80'],[20,'#fde047'],[30,'#fb923c'],[42,'#ef4444']], text: v => deg(v) },
  precip: { label: 'lPrecip', v: 'precipitation', stops: [[0,'#ffffff00'],[0.1,'#93c5fd'],[1,'#3b82f6'],[4,'#1d4ed8'],[10,'#7c3aed']], text: v => v.toFixed(1) + ' mm' },
  snow: { label: 'lSnow', v: 'snowfall', stops: [[0,'#ffffff00'],[0.05,'#e0f2fe'],[0.5,'#7dd3fc'],[2,'#818cf8'],[5,'#c084fc']], text: v => v.toFixed(1) + ' cm' },
  cloud: { label: 'lCloud', v: 'cloud_cover', stops: [[0,'#fde68a'],[40,'#cbd5e1'],[70,'#94a3b8'],[100,'#475569']], text: v => Math.round(v) + '%' },
  wind: { label: 'lWind', v: 'wind_speed_10m', stops: [[0,'#e0f2fe'],[12,'#86efac'],[28,'#fde047'],[50,'#fb923c'],[80,'#ef4444']], text: v => spd(v) },
  radar: { label: 'lRadar' }
};
const hexRgb = h => [1, 3, 5, 7].map((i, k) => h.length > i ? parseInt(h.slice(i, i + 2), 16) : (k === 3 ? 255 : 0));
function colorAt(stops, v) {
  if (v <= stops[0][0]) return hexRgb(stops[0][1]);
  for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) {
    const f = (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]), a = hexRgb(stops[i - 1][1]), b = hexRgb(stops[i][1]);
    return a.map((c, k) => c + (b[k] - c) * f);
  }
  return hexRgb(stops.at(-1)[1]);
}
/* Asosiy xarita: OpenFreeMap (kalit va Referer talab qilmaydi, file:// da ham ishlaydi).
   U yuklanmasa va sahifa http(s) orqali ochilgan bo'lsa, zaxira sifatida OSM plitkalari. */
function addBaseMap() {
  const useOsm = () => {
    if (!location.protocol.startsWith('http')) { $('mapStatus').textContent = t('mapNoLib'); return; }
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  };
  if (!L.maplibreGL || !window.maplibregl) return useOsm();
  try {
    const layer = L.maplibreGL({ style: 'https://tiles.openfreemap.org/styles/liberty' }).addTo(map);
    map.attributionControl.addAttribution('<a href="https://openfreemap.org/">OpenFreeMap</a> © <a href="https://openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
    const gl = layer.getMaplibreMap();
    let loaded = false, failed = false;
    const fallback = () => { if (loaded || failed) return; failed = true; layer.remove(); useOsm(); };
    const timer = setTimeout(fallback, 15000);
    gl.once('styledata', () => { loaded = true; clearTimeout(timer); });
    gl.on('error', () => { if (!loaded) { clearTimeout(timer); fallback(); } });
  } catch { useOsm(); } // masalan, WebGL o'chirilgan
}
function placeMarker() {
  if (!map) return;
  marker?.remove();
  marker = L.circleMarker([S.place.latitude, S.place.longitude], { radius: 8, color: '#fff', weight: 3, fillColor: '#e5484d', fillOpacity: 1 }).addTo(map);
}
function initMap() {
  if (!window.L) { $('mapEl').innerHTML = `<p style="padding:1rem">${t('mapNoLib')}</p>`; return; }
  map = L.map('mapEl', { minZoom: 2, worldCopyJump: true, scrollWheelZoom: false, maxBounds: [[-85, -540], [85, 540]] }).setView([S.place.latitude, S.place.longitude], 5);
  addBaseMap();
  placeMarker();
  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('blur', () => map.scrollWheelZoom.disable());
  map.on('click', e => mapClick(e.latlng.wrap()));
  map.on('moveend', () => scheduleLayer());
}
async function mapClick(ll) {
  const point = { latitude: ll.lat, longitude: ll.lng, point: true, name: '' };
  const popup = L.popup().setLatLng(ll).setContent(t('loading')).openOn(map);
  const [wx, geo] = await Promise.allSettled([
    getJSON(API.forecast + '?' + qs({ ...base(point), current: 'temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,precipitation,cloud_cover' })),
    getJSON(API.reverse + '?' + qs({ format: 'jsonv2', lat: ll.lat.toFixed(4), lon: ll.lng.toFixed(4), zoom: 10, 'accept-language': S.lang }), { ttl: 864e5 })
  ]);
  if (geo.status === 'fulfilled' && geo.value.address) {
    const a = geo.value.address;
    Object.assign(point, { name: a.city || a.town || a.village || a.county || a.state || geo.value.name || '', admin1: a.state, country_code: a.country_code?.toUpperCase() });
  }
  if (wx.status !== 'fulfilled') { popup.setContent(esc(errText(wx.reason))); return; }
  point.timezone = wx.value.timezone;
  const c = wx.value.current;
  const el = document.createElement('div');
  el.innerHTML = `<b>${esc(placeName(point))}</b><br>${esc(countryName(point.country_code))}<br><span style="font-size:1.5rem">${deg(c.temperature_2m)}</span> ${esc(wmo(effectiveCode(c.weather_code, c.precipitation, c.cloud_cover)).text)}<br>${t('wind')}: ${windText(c.wind_speed_10m, c.wind_direction_10m)}<br><button type="button">${t('openCity')}</button>`;
  el.querySelector('button').onclick = () => { map.closePopup(); selectPlace(point); location.hash = 'today'; };
  popup.setContent(el);
}
function renderMapUi() {
  $('layerBtns').innerHTML = Object.entries(LAYERS).map(([k, l]) => `<button type="button" data-l="${k}" class="${k === mapLayer ? 'on' : ''}">${t(l.label)}</button>`).join('');
  const l = LAYERS[mapLayer];
  $('sliderWrap').hidden = !l.v;
  $('mapLegend').innerHTML = l.stops ? l.stops.slice(mapLayer === 'precip' || mapLayer === 'snow' ? 1 : 0).map(([v, c]) => `<span style="background:${c}">${esc(l.text(v))}</span>`).join('') : '';
  $('mapHourOut').textContent = +$('mapHour').value ? '+' + $('mapHour').value + ' h' : t('now');
  if (!l.v) $('mapStatus').textContent = mapLayer === 'radar' ? t('radarNote') : t('mapHint');
}
function setLayer(k) {
  mapLayer = k; mapToken++;
  if (overlay) { overlay.remove(); overlay = null; }
  if (radarLayer) { radarLayer.remove(); radarLayer = null; }
  gridData = null;
  renderMapUi();
  if (map) scheduleLayer(0);
}
function scheduleLayer(delay = 700) { clearTimeout(mapTimer); mapTimer = setTimeout(drawLayer, delay); }
async function drawLayer() {
  if (!map || !mapVisible || mapLayer === 'none') return;
  const my = ++mapToken;
  if (mapLayer === 'radar') {
    try {
      const r = await getJSON(API.radar, { ttl: 5 * 6e4 });
      if (my !== mapToken) return;
      const frame = r.radar.past.at(-1);
      const url = `${r.host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`;
      if (radarLayer?._url !== url) { radarLayer?.remove(); radarLayer = L.tileLayer(url, { opacity: .75, maxNativeZoom: 7, maxZoom: 18, zIndex: 5 }).addTo(map); }
      $('mapStatus').textContent = `${t('radarNote')} ${new Date(frame.time * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } catch { $('mapStatus').textContent = t('unavailable'); }
    return;
  }
  // Ekran bo'ylab teng taqsimlangan nuqtalar (Merkator buzilishisiz)
  const COLS = 9, ROWS = 6, size = map.getSize(), points = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ll = map.containerPointToLatLng([(c + .5) * size.x / COLS, (r + .5) * size.y / ROWS]);
    points.push({ lat: Math.max(-85, Math.min(85, ll.lat)).toFixed(2), lon: L.latLng(0, ll.lng).wrap().lng.toFixed(2) });
  }
  const bounds = map.getBounds();
  const url = API.forecast + '?' + qs({ latitude: points.map(p => p.lat).join(','), longitude: points.map(p => p.lon).join(','), hourly: 'temperature_2m,precipitation,snowfall,cloud_cover,wind_speed_10m,wind_direction_10m', forecast_hours: 25, timeformat: 'unixtime' });
  $('mapStatus').textContent = t('loading');
  try {
    const res = await getJSON(url, { ttl: 15 * 6e4 });
    if (my !== mapToken) return;
    gridData = { res: [].concat(res), COLS, ROWS, bounds, size };
    paintGrid();
  } catch (e) { if (my === mapToken) { $('mapStatus').textContent = errText(e); overlay?.remove(); overlay = null; } }
}
function paintGrid() {
  const l = LAYERS[mapLayer];
  if (!gridData || !l.v) return;
  const { res, COLS, ROWS, bounds, size } = gridData, h = +$('mapHour').value;
  const values = res.map(r => r.hourly[l.v]?.[h]);
  const small = document.createElement('canvas');
  small.width = COLS; small.height = ROWS;
  const sg = small.getContext('2d'), img = sg.createImageData(COLS, ROWS);
  values.forEach((v, i) => { if (num(v)) { const [r, g, b, a] = colorAt(l.stops, v); img.data.set([r, g, b, a * .62], i * 4); } });
  sg.putImageData(img, 0, 0);
  const cv = document.createElement('canvas');
  cv.width = Math.round(size.x); cv.height = Math.round(size.y);
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = true;
  g.drawImage(small, 0, 0, cv.width, cv.height);
  g.textAlign = 'center'; g.font = '600 11px system-ui';
  const cw = cv.width / COLS, ch = cv.height / ROWS, narrow = cw < 55;
  values.forEach((v, i) => {
    if (!num(v) || (narrow && (i % COLS) % 2)) return;
    const x = (i % COLS + .5) * cw, y = (Math.floor(i / COLS) + .5) * ch;
    const label = l.text(v);
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.fillStyle = '#0b1b33';
    g.strokeText(label, x, y + 14); g.fillText(label, x, y + 14);
    const dir = res[i].hourly.wind_direction_10m?.[h];
    if (mapLayer === 'wind' && num(dir)) { // o'q shamol ketayotgan tomonga
      g.save(); g.translate(x, y - 8); g.rotate((dir + 180) * Math.PI / 180);
      g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 7); g.lineTo(0, 3); g.lineTo(-7, 7); g.closePath();
      g.strokeStyle = '#fff'; g.stroke(); g.fill(); g.restore();
    }
  });
  overlay?.remove();
  overlay = L.imageOverlay(cv.toDataURL(), bounds, { interactive: false }).addTo(map);
  const at = res[0].hourly.time[h];
  $('mapStatus').textContent = at ? `${stamp(at * 1000)} (${tzOf()})` : t('noData');
}

/* ---------- 9. Qo'shimcha bo'limlar ---------- */
async function loadExtras(my, force) {
  const place = S.place, tz = S.data?.timezone || place.timezone;
  const alive = () => my === S.seq;
  const q = { ...base(place), ...(tz ? { timezone: tz } : {}) };
  loadConsensus(place, alive, force);
  getJSON(API.forecast + '?' + qs({ ...q, forecast_days: 7, daily: 'moonrise,moonset' }), { force })
    .then(r => { if (alive()) { S.moon = r; renderMetrics(); renderSun(); } })
    .catch(() => { if (alive()) { S.moon = null; renderSun(); } });
  S.air = S.air || { loading: true }; renderAir();
  getJSON(API.air + '?' + qs({ ...q, forecast_days: 5, current: 'european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone', hourly: 'european_aqi' }), { force })
    .then(r => { if (alive()) { S.air = r; renderAir(); } })
    .catch(e => { if (alive()) { S.air = { error: errText(e) }; renderAir(); } });
  if (['US', 'PR', 'GU', 'VI', 'AS', 'MP'].includes(place.country_code)) {
    S.nws = { loading: true }; renderAlerts();
    getJSON(API.nws + '?point=' + place.latitude.toFixed(4) + ',' + place.longitude.toFixed(4), { force })
      .then(r => { if (alive()) { S.nws = { list: r.features || [] }; renderAlerts(); } })
      .catch(() => { if (alive()) { S.nws = { error: true }; renderAlerts(); } });
  }
  if (monthVisible) loadMonth();
}
const aqiIndex = v => v <= 20 ? 0 : v <= 40 ? 1 : v <= 60 ? 2 : v <= 80 ? 3 : v <= 100 ? 4 : 5;
function renderAir() {
  const box = $('airBody'), a = S.air;
  if (!a || a.loading) { box.innerHTML = a ? `<span class="spin"></span> ${t('loading')}` : `<p class="muted">${t('noData')}</p>`; return; }
  if (a.error) { box.innerHTML = `<p>${esc(a.error)}</p><button type="button" class="btn" data-act="retry">${t('retry')}</button>`; return; }
  const c = a.current || {}, aqi = c.european_aqi;
  const rows = [['PM2.5', c.pm2_5], ['PM10', c.pm10], ['O₃', c.ozone], ['NO₂', c.nitrogen_dioxide], ['SO₂', c.sulphur_dioxide], ['CO', c.carbon_monoxide]];
  const byDay = {};
  a.hourly?.time.forEach((s, i) => { const v = a.hourly.european_aqi[i]; if (num(v)) { const d = isoDay(s * 1000, tzOf()); byDay[d] = Math.max(byDay[d] ?? 0, v); } });
  box.innerHTML = num(aqi) ? `<div class="big">${Math.round(aqi)}</div><strong>${t('aqiLevels').split('|')[aqiIndex(aqi)]}</strong> <span class="muted">European AQI · US AQI ${val(c.us_aqi)}</span>
    <div class="meter"><i style="left:${Math.min(aqi, 120) / 1.2}%"></i></div>
    ${rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${val(v, ' µg/m³', 1)}</b></div>`).join('')}
    ${Object.entries(byDay).filter(([d]) => d >= todayIso()).slice(0, 5).map(([d, v]) => `<div class="kv"><span>${niceDate(d)}</span><b>max AQI ${Math.round(v)}</b></div>`).join('')}` : `<p class="muted">${t('noData')}</p>`;
}
const uvLevel = v => num(v) ? t('uvLevels').split('|')[v < 3 ? 0 : v < 6 ? 1 : v < 8 ? 2 : v < 11 ? 3 : 4] : '';
function renderUv() {
  const c = S.data?.current, ti = todayIndex();
  if (!c) { $('uvBody').innerHTML = `<p class="muted">${t('noData')}</p>`; return; }
  $('uvBody').innerHTML = `<div class="big">${val(c.uv_index, '', 1)}</div><strong>${uvLevel(c.uv_index)}</strong><div class="meter"><i style="left:${Math.min(c.uv_index || 0, 12) / .12}%"></i></div>
    <div class="kv"><span>${t('todayMax')}</span><b>${val(ti >= 0 ? D('uv_index_max', ti) : null, '', 1)}</b></div>
    ${ti < 0 ? '' : Array.from({ length: 4 }, (_, k) => ti + k + 1).map(i => `<div class="kv"><span>${niceDate(dailyDate(i))}</span><b>${val(D('uv_index_max', i), '', 1)} ${uvLevel(D('uv_index_max', i))}</b></div>`).join('')}
    <p class="muted">${t('uvAdvice')}</p>`;
}
function renderSun() {
  const ti = todayIndex();
  if (ti < 0) { $('sunBody').innerHTML = `<p class="muted">${t('noData')}</p>`; return; }
  const rise = D('sunrise', ti), set = D('sunset', ti), valid = rise > 0 && set > rise;
  const f = valid ? Math.max(0, Math.min(1, (Date.now() / 1000 - rise) / (set - rise))) : 0;
  const a = Math.PI * (1 - f), up = valid && Date.now() / 1000 > rise && Date.now() / 1000 < set;
  $('sunBody').innerHTML = `<svg viewBox="0 0 220 120" style="width:100%;max-width:300px;display:block;margin:auto" aria-hidden="true">
      <path d="M20 105A90 90 0 0 1 200 105" fill="none" stroke="var(--c1)" stroke-width="2" stroke-dasharray="4 5"/><line x1="5" x2="215" y1="105" y2="105" stroke="var(--line)"/>
      ${up ? `<circle cx="${110 + 90 * Math.cos(a)}" cy="${105 - 90 * Math.sin(a)}" r="9" fill="#ffc94a"/>` : ''}</svg>
    <div class="kv"><span>${t('sunrise')}</span><b>${timeOrDash(rise)}</b></div><div class="kv"><span>${t('sunset')}</span><b>${timeOrDash(set)}</b></div>
    <div class="kv"><span>${t('daylight')}</span><b>${valid ? `${Math.floor((set - rise) / 3600)}h ${Math.round((set - rise) % 3600 / 60)}m` : '—'}</b></div>
    <div class="kv"><span>${t('moonrise')}</span><b>${moonValue('moonrise')}</b></div><div class="kv"><span>${t('moonset')}</span><b>${moonValue('moonset')}</b></div>`;
}
function modelNotices() {
  const start = hourIndex(Date.now());
  if (start < 0) return [];
  const rules = [
    ['aStorm', i => H('weather_code', i) >= 95], ['aIce', i => [56, 57, 66, 67].includes(H('weather_code', i))],
    ['aWind', i => H('wind_gusts_10m', i) >= 60, i => spd(H('wind_gusts_10m', i))], ['aRain', i => H('precipitation', i) >= 7.6, i => val(H('precipitation', i), ' mm/h', 1)],
    ['aSnow', i => H('snowfall', i) >= 2, i => val(H('snowfall', i), ' cm/h', 1)], ['aHeat', i => H('apparent_temperature', i) >= 38, i => deg(H('apparent_temperature', i))],
    ['aCold', i => num(H('apparent_temperature', i)) && H('apparent_temperature', i) <= -20, i => deg(H('apparent_temperature', i))],
    ['aUv', i => H('uv_index', i) >= 8, i => val(H('uv_index', i), '', 1)], ['aFog', i => [45, 48].includes(H('weather_code', i))]
  ];
  const out = [];
  for (const [key, test, detail] of rules) {
    for (let i = start; i < Math.min(start + 48, S.data.hourly.time.length); i++) if (test(i)) { out.push({ key, ms: S.data.hourly.time[i] * 1000, detail: detail?.(i) || '' }); break; }
  }
  return out;
}
function renderAlerts() {
  const n = S.nws;
  let official;
  if (!n) official = `<p class="muted">${t('noOfficial')} <a href="https://severeweather.wmo.int/" target="_blank" rel="noopener">WMO Severe Weather</a></p>`;
  else if (n.loading) official = `<span class="spin"></span>`;
  else if (n.error) official = `<p>${t('unavailable')}</p>`;
  else official = `<h3>${t('official')}</h3>` + (n.list.length ? n.list.slice(0, 8).map(({ properties: p }) => `<div class="alert official"><b>${esc(p.event)}</b> · ${esc(p.severity)}<br>${esc(p.headline)}<details><summary>…</summary><p>${esc(p.description)}</p></details></div>`).join('') : `<p>${t('noneActive')}</p>`);
  const notes = modelNotices();
  $('alertsBody').innerHTML = official + `<h3>${t('modelNotes')}</h3>` + (!S.data ? `<p class="muted">${t('noData')}</p>` : notes.length ? notes.map(x => `<div class="alert"><b>${t(x.key)}</b> ${x.detail}<br><span class="muted">${stamp(x.ms)}</span></div>`).join('') : `<p>${t('noNotes')}</p>`);
}

/* Bir so'rovda bir nechta shahar */
async function multi(places, extra) {
  const r = await getJSON(API.forecast + '?' + qs({ latitude: places.map(p => p.latitude.toFixed(4)).join(','), longitude: places.map(p => p.longitude.toFixed(4)).join(','), timezone: places.map(p => p.timezone || 'auto').join(','), timeformat: 'unixtime', ...extra }));
  return [].concat(r);
}
async function tiles(box, places, removable) {
  if (!places.length) { box.innerHTML = `<p class="muted">${t('favEmpty')}</p>`; return; }
  const draw = (data, note) => {
    box.innerHTML = places.map((p, i) => {
      const c = data?.[i]?.current, ec = c && effectiveCode(c.weather_code, c.precipitation, c.cloud_cover);
      return `<div class="tile-wrap"><button type="button" class="tile" data-i="${i}"><strong>${flag(p.country_code)} ${esc(placeName(p))}</strong><span>${esc(countryName(p.country_code))}</span>
        ${c ? `${icon(ec, !!c.is_day)}<b>${deg(c.temperature_2m)}</b><span>${esc(wmo(ec).text)}</span><span>${hm(Date.now(), data[i].timezone)} · 💨 ${spd(c.wind_speed_10m)}</span>` : `<span>${note}</span>`}</button>
        ${removable ? `<button type="button" class="remove" data-rm="${i}" aria-label="${t('remove')}">×</button>` : ''}</div>`;
    }).join('');
    box.onclick = e => {
      const rm = e.target.closest('[data-rm]');
      if (rm) { S.favs.splice(+rm.dataset.rm, 1); store.set('favs', S.favs); renderLists(); renderHero(); return; }
      const b = e.target.closest('.tile');
      if (b) { selectPlace(places[+b.dataset.i]); location.hash = 'today'; }
    };
  };
  const token = box._token = (box._token || 0) + 1;
  draw(null, t('loading'));
  try { const data = await multi(places, { current: 'temperature_2m,weather_code,is_day,wind_speed_10m,precipitation,cloud_cover' }); if (box._token === token) draw(data); }
  catch (e) { if (box._token === token) draw(null, esc(errText(e))); }
}
function renderLists() {
  tiles($('favList'), [...S.favs], true);
  $('recentList').innerHTML = S.recent.length ? S.recent.map((p, i) => `<button type="button" data-i="${i}">${flag(p.country_code)} ${esc(placeName(p))}${p.country_code ? ', ' + esc(countryName(p.country_code)) : ''}</button>`).join('') : `<p class="muted">${t('recentEmpty')}</p>`;
}
const loadWorld = () => tiles($('worldBody'), WORLD, false);

async function renderCompare() {
  const box = $('cmpBody'), list = [...S.compare], token = box._token = (box._token || 0) + 1;
  if (!list.length) { box.innerHTML = `<p class="muted">${t('cmpEmpty')}</p>`; return; }
  box.innerHTML = `<span class="spin"></span> ${t('loading')}`;
  try {
    const data = await multi(list, { current: 'temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m,wind_direction_10m,pressure_msl,cloud_cover,precipitation', daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max', forecast_days: 2 });
    if (box._token !== token) return;
    const row = (label, fn) => `<tr><th>${label}</th>${data.map((d, i) => `<td>${fn(d, i)}</td>`).join('')}</tr>`;
    box.innerHTML = `<table><tr><th></th>${list.map((p, i) => `<th>${flag(p.country_code)} <b>${esc(placeName(p))}</b> <button type="button" class="link" data-rm="${i}" aria-label="${t('remove')}">×</button></th>`).join('')}</tr>
      ${row(t('localTimeL'), d => hm(Date.now(), d.timezone))}${row(t('condition'), d => esc(wmo(effectiveCode(d.current.weather_code, d.current.precipitation, d.current.cloud_cover)).text))}
      ${row(t('temperature'), d => `<b>${deg(d.current.temperature_2m)}</b>`)}${row(t('feels'), d => deg(d.current.apparent_temperature))}
      ${row(`${t('today')} max/min`, d => `${deg(d.daily.temperature_2m_max[0])} / ${deg(d.daily.temperature_2m_min[0])}`)}
      ${row(`${t('tomorrow')} max/min`, d => `${deg(d.daily.temperature_2m_max[1])} / ${deg(d.daily.temperature_2m_min[1])}`)}
      ${row(t('rainProb'), d => pct(d.daily.precipitation_probability_max[0]))}${row(t('wind'), d => windText(d.current.wind_speed_10m, d.current.wind_direction_10m))}
      ${row(t('humidity'), d => pct(d.current.relative_humidity_2m))}${row(t('pressure'), d => val(d.current.pressure_msl, ' hPa'))}${row(t('clouds'), d => pct(d.current.cloud_cover))}${row(t('uv'), d => val(d.daily.uv_index_max[0], '', 1))}</table>`;
  } catch (e) { if (box._token === token) box.innerHTML = `<p>${esc(errText(e))}</p><button type="button" class="btn" data-act="cmp">${t('retry')}</button>`; }
}
function addCompare(p) {
  if (S.compare.some(x => pid(x) === pid(p))) return;
  if (S.compare.length >= 4) return toast(t('cmpFull'));
  S.compare.push(slim(p)); store.set('compare', S.compare); renderCompare();
}

/* ---------- 10. Fon animatsiyasi ---------- */
const fx = { ctx: null, items: [], mode: '', raf: 0, last: 0 };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function updateSky() {
  const v = nowValues();
  const g = v ? WMO[v.code]?.[0] : 'cloudy';
  const night = v && !v.isDay;
  const sky = ['rain', 'drizzle'].includes(g) ? 'rain' : g === 'snow' ? 'snow' : g === 'storm' ? 'storm' : g === 'fog' ? 'fog' : night ? 'night' : g === 'clear' ? 'clear' : 'cloudy';
  document.body.dataset.sky = sky;
  const mode = ['rain', 'storm'].includes(sky) ? 'rain' : sky === 'snow' ? 'snow' : night && ['clear', 'partly'].includes(g) ? 'stars' : ['cloudy', 'partly'].includes(g) || sky === 'fog' ? 'clouds' : g === 'clear' ? 'sun' : 'none';
  if (mode !== fx.mode) { fx.mode = mode; setupFx(); }
}
function setupFx() {
  const cv = $('fx');
  cv.width = innerWidth; cv.height = innerHeight;
  fx.ctx = cv.getContext('2d');
  const count = { rain: 140, snow: 100, stars: 130, clouds: 7, sun: 1 }[fx.mode] || 0;
  const n = innerWidth < 700 && count > 20 ? count / 2 : count;
  fx.items = Array.from({ length: n }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random(), v: .4 + Math.random() }));
  cancelAnimationFrame(fx.raf);
  fx.raf = requestAnimationFrame(frame);
}
function frame(now) {
  const g = fx.ctx, cv = g.canvas;
  if (now - fx.last >= 33) { // ~30 kadr/s yetarli
    fx.last = now;
    g.clearRect(0, 0, cv.width, cv.height);
    for (const p of fx.items) {
      if (fx.mode === 'rain') { g.strokeStyle = 'rgba(160,200,255,.4)'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 3, p.y + 14 + p.r * 10); g.stroke(); p.y += 18 * p.v; p.x -= 3; }
      else if (fx.mode === 'snow') { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(p.x, p.y, 1 + p.r * 2.5, 0, 7); g.fill(); p.y += 1.8 * p.v; p.x += Math.sin(p.y / 40) * .6; }
      else if (fx.mode === 'stars') { g.fillStyle = `rgba(255,255,255,${.3 + .6 * Math.abs(Math.sin(now / 1400 * p.v + p.r * 9))})`; g.fillRect(p.x, p.y, 1 + p.r * 1.4, 1 + p.r * 1.4); }
      else if (fx.mode === 'clouds') {
        const w = 160 + p.r * 220;
        const grad = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, w);
        grad.addColorStop(0, 'rgba(255,255,255,.2)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.save(); g.translate(p.x, p.y); g.scale(1, .45); g.translate(-p.x, -p.y); g.fillStyle = grad; g.beginPath(); g.arc(p.x, p.y, w, 0, 7); g.fill(); g.restore();
        p.x += .35 * p.v; if (p.x - w > cv.width) p.x = -w;
        continue;
      } else if (fx.mode === 'sun') {
        const x = cv.width * .86, y = 120, r = 220 + Math.sin(now / 1800) * 25;
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(255,225,130,.55)'); grad.addColorStop(1, 'rgba(255,225,130,0)');
        g.fillStyle = grad; g.fillRect(x - r, y - r, r * 2, r * 2);
        continue;
      }
      if (p.y > cv.height) { p.y = -20; p.x = Math.random() * cv.width; }
      if (p.x < -20) p.x = cv.width;
    }
  }
  if (fx.items.length && !document.hidden && !reduceMotion.matches) fx.raf = requestAnimationFrame(frame);
}

/* ---------- Ishga tushirish va hodisalar ---------- */
function applyLang() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-i]').forEach(el => el.dataset.i && isNaN(el.dataset.i) && (el.textContent = t(el.dataset.i)));
  document.querySelectorAll('[data-ph]').forEach(el => el.placeholder = t(el.dataset.ph));
  document.querySelectorAll('[data-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.aria)));
  document.querySelectorAll('[data-title]').forEach(el => { el.title = t(el.dataset.title); el.setAttribute('aria-label', t(el.dataset.title)); });
}
function applyPrefs() {
  document.documentElement.dataset.theme = S.theme;
  $('themeBtn').textContent = S.theme === 'dark' ? '☀️' : '🌙';
  $('unitTemp').textContent = '°' + S.temp;
  $('unitWind').textContent = S.speed === 'mph' ? 'mph' : 'km/h';
  $('langSel').value = S.lang;
}
function redrawEverything() {
  applyPrefs(); applyLang(); fillCountries(); renderMapUi(); paintGrid(); renderAll(); renderLists(); loadWorld(); renderCompare();
  map?.closePopup();
}
let monthVisible = false;
function observe(id, cb) {
  if (!('IntersectionObserver' in window)) return cb(true);
  new IntersectionObserver(es => cb(es[0].isIntersecting), { rootMargin: '150px' }).observe($(id));
}
function bind() {
  autocomplete($('searchInput'), $('suggestions'), p => { selectPlace(p); location.hash = 'today'; });
  autocomplete($('cmpInput'), $('cmpSug'), addCompare);
  $('geoBtn').onclick = useMyLocation;
  $('unitTemp').onclick = () => { S.temp = S.temp === 'C' ? 'F' : 'C'; store.set('temp', S.temp); redrawEverything(); };
  $('unitWind').onclick = () => { S.speed = S.speed === 'kmh' ? 'mph' : 'kmh'; store.set('speed', S.speed); redrawEverything(); };
  $('themeBtn').onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; store.set('theme', S.theme); applyPrefs(); renderCharts(); };
  $('langSel').onchange = e => { S.lang = e.target.value; store.set('lang', S.lang); if (S.month?.error) S.month = null; redrawEverything(); if (S.data) $('status').hidden = true; };
  const menu = open => { $('nav').classList.toggle('open', open); $('menuBtn').setAttribute('aria-expanded', open); };
  $('menuBtn').onclick = () => menu(!$('nav').classList.contains('open'));
  $('nav').onclick = e => { const a = e.target.closest('a'); if (!a) return; if (a.dataset.layer) setLayer(a.dataset.layer); menu(false); };
  $('retryBtn').onclick = () => { loadWeather(true); loadWorld(); renderLists(); };
  $('refreshBtn').onclick = () => loadWeather(true);
  $('favBtn').onclick = () => {
    const i = S.favs.findIndex(f => pid(f) === pid(S.place));
    if (i >= 0) S.favs.splice(i, 1); else S.favs.unshift(slim(S.place));
    store.set('favs', S.favs); renderHero(); renderLists();
  };
  $('quickDays').onclick = e => { const b = e.target.closest('[data-day]'); if (b) { S.day = +b.dataset.day; renderWeek(); $('week').scrollIntoView(); } };
  $('weekCards').onclick = e => { const b = e.target.closest('[data-day]'); if (b) openDay(+b.dataset.day); };
  $('offsets').onclick = e => { const b = e.target.closest('[data-o]'); if (b) { S.pick = { offset: +b.dataset.o }; renderOffsets(); renderPicked(); const el = document.querySelector('#strip .hour.on'); if (el) $('strip').scrollTo({ left: el.offsetLeft - $('strip').offsetLeft, behavior: 'smooth' }); } };
  $('strip').onclick = e => { const b = e.target.closest('.hour'); if (b) { S.pick = { time: S.data.hourly.time[+b.dataset.i], offset: null }; renderOffsets(); renderPicked(); } };
  $('chartRange').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; S.chartHours = +b.dataset.h; [...$('chartRange').children].forEach(x => x.classList.toggle('on', x === b)); renderCharts(); };
  $('calPrev').onclick = () => shiftMonth(-1);
  $('calNext').onclick = () => shiftMonth(1);
  $('calGrid').onclick = e => { const b = e.target.closest('[data-date]'); if (!b) return; $('planDate').value = b.dataset.date; renderCalendar(); runPlan(); };
  $('planDate').onchange = () => { if ($('planDate').value) calMonth = $('planDate').value.slice(0, 7); renderCalendar(); };
  $('selCountry').onchange = onCountry;
  $('selRegion').onchange = onRegion;
  $('selCity').onchange = () => { $('cityText').value = ''; };
  $('planForm').onsubmit = submitPlan;
  $('layerBtns').onclick = e => { const b = e.target.closest('[data-l]'); if (b) setLayer(b.dataset.l); };
  $('mapHour').oninput = () => { renderMapUi(); paintGrid(); };
  $('cmpCurrent').onclick = () => addCompare(S.place);
  $('cmpBody').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { S.compare.splice(+b.dataset.rm, 1); store.set('compare', S.compare); renderCompare(); } else if (e.target.closest('[data-act="cmp"]')) renderCompare(); };
  $('recentList').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { selectPlace(S.recent[+b.dataset.i]); location.hash = 'today'; } };
  $('clearRecent').onclick = () => { S.recent = []; store.set('recent', []); renderLists(); };
  $('monthBody').onclick = e => { if (e.target.closest('[data-act="month"]')) { S.month = null; loadMonth(); } };
  $('airBody').onclick = e => { if (e.target.closest('[data-act="retry"]')) loadWeather(true); };
  const net = () => { $('offline').hidden = navigator.onLine; };
  addEventListener('online', () => { net(); loadWeather(true); loadWorld(); renderLists(); renderCompare(); });
  addEventListener('offline', net);
  net();
  let rt, lastW = innerWidth;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { setupFx(); if (innerWidth !== lastW) { lastW = innerWidth; renderCharts(); map?.invalidateSize(); } }, 200); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    setupFx();
    if (Date.now() - S.fetchedAt > REFRESH_MS) loadWeather();
  });
}
function init() {
  $('planDate').value = addDays(isoDay(Date.now(), S.place.timezone || 'UTC'), 1);
  applyPrefs(); applyLang(); fillCountries(); bind(); initMap(); renderMapUi();
  const saved = store.get('last.' + pid(S.place));
  if (saved) { S.data = saved.data; S.fetchedAt = saved.at; }
  renderAll(); renderLists(); renderCompare();
  loadWeather();
  observe('map', v => { mapVisible = v; if (v) { map?.invalidateSize(); if (mapLayer !== 'none' && !gridData) scheduleLayer(0); } });
  observe('month', v => { monthVisible = v; if (v && S.data && !S.month) loadMonth(); });
  let worldLoaded = false;
  observe('world', v => { if (v && !worldLoaded) { worldLoaded = true; loadWorld(); } });
  setInterval(tick, 1000);
  let lastHour = hourIndex(Date.now());
  setInterval(() => { const h = hourIndex(Date.now()); if (h !== lastHour) { lastHour = h; renderAll(); } }, 15000);
  setInterval(() => { if (!document.hidden && navigator.onLine) loadWeather(true); }, REFRESH_MS);
}
init();
