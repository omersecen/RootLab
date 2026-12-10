# RootLab

Web Programming dönem projesi. RootLab, kısa İngilizce dersleri, quizleri ve yazılı mülakat pratiğini bir araya getiriyor.

## Yerelde çalıştırma

Node.js 22.12 veya üstü ve PostgreSQL gerekir. PostgreSQL'i yerelde kurabilir ya da Docker ile çalıştırabilirsin.

```bash
cp .env.example .env
docker compose up -d --wait
npm ci
npx prisma generate
npm run db:migrate
npm run db:seed
npm run dev
```

Kurulu bir PostgreSQL sunucun varsa Docker komutunu atlayıp `.env` dosyasındaki `DATABASE_URL` değerini kendi bağlantınla değiştir. Admin hesabı için seed komutundan önce `ADMIN_EMAIL` ve en az 8 karakterlik bir `ADMIN_PASSWORD` ayarla.

Tarayıcıda `http://127.0.0.1:5173` adresini aç. Express, `http://127.0.0.1:4100` adresinde çalışır. Vite, tarayıcının `/api` isteklerini Express’e iletir. Postman için `GET /api/fields` ve `GET /api/topics/rest-apis` örnek başlangıç noktalarıdır.

## İçerik

4 alan, 16 İngilizce ders, 48 quiz sorusu, 16 Explain Mode görevi ve 32 mülakat sorusu var. Quiz soruları konuya bağlı ve her denemede aynı sırada açılır. Sunucu gönderilen seçenekleri doğru cevaplarla karşılaştırır ve puanı kaydeder. Yazılı alıştırmalarda öğrenci cevabını örnek metin ve kontrol listesiyle değerlendirir.

## Sunum akışı

1. Öğrenci hesabı aç ve **Web Development → REST APIs** dersine gir.
2. Dersi tamamlandı olarak işaretle ve yer imine ekle. Üç soruluk quizi çöz.
3. Explain Mode’da İngilizce cevabı kaydet, örnek metin ve kontrol listesini göster.
4. Interview Practice’te bir soruya yanıt ver. Dashboard’da ilerlemeyi, quiz puanını ve yazılı pratik geçmişini aç.
5. Admin hesabıyla ders, quiz sorusu ve mülakat sorusu yönetimini göster.

React ekranları ve formları gösterir. Express kimliği, yetkiyi ve quiz cevaplarını kontrol eder. Prisma, PostgreSQL’deki kayıtları okur ve yazar. Dashboard bir konunun son quiz puanı üçte ikinin altındaysa konuyu tekrar listesine ekler.

Derlenmiş uygulamayı yerelde denemek için `npm run build` ve `npm start` çalıştırıp `http://127.0.0.1:4100` adresini aç. `NODE_ENV=production` ile oturum çerezi HTTPS üzerinden gönderilir.
