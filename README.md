# RootLab

Web Programming dönem projesi. RootLab, kısa İngilizce dersleri, quizleri ve yazılı mülakat pratiğini bir araya getiriyor.

## Veritabanı ve API

Node.js 22.12 veya üstü ve PostgreSQL gerekir. PostgreSQL'i yerelde kurabilir ya da Docker ile çalıştırabilirsin.

```bash
cp .env.example .env
docker compose up -d --wait
npm ci
npx prisma generate
npm run db:migrate
npm run db:seed
npm run dev:api
```

Kurulu bir PostgreSQL sunucun varsa Docker komutunu atlayıp `.env` dosyasındaki `DATABASE_URL` değerini kendi bağlantınla değiştir. Admin hesabı için seed komutundan önce `ADMIN_EMAIL` ve en az 8 karakterlik bir `ADMIN_PASSWORD` ayarla.

Express API varsayılan olarak `http://127.0.0.1:4100` adresinde çalışır. Postman veya tarayıcıdan `GET /api/fields` ve `GET /api/topics/rest-apis` ile başlayabilirsin.

## İçerik

4 alan, 16 İngilizce ders, 48 quiz sorusu, 16 Explain Mode görevi ve 32 mülakat sorusu var. Quiz soruları konuya bağlı ve her denemede aynı sırada açılır. Sunucu gönderilen seçenekleri doğru cevaplarla karşılaştırır ve puanı kaydeder. Yazılı alıştırmalarda öğrenci cevabını örnek metin ve kontrol listesiyle değerlendirir.
