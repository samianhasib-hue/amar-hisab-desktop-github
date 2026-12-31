# আমার হিসাব | Windows Desktop

এটি পুরোনো **আমার হিসাব** অ্যাপের Laptop/Desktop সংস্করণ। পুরোনো অ্যাপের আয়, ব্যয়, মেইন সেভিংস, মাসিক সেভিংস খাত, অটো ভাগ, Savings Target, টাকা তোলা/স্থানান্তর, সাপ্তাহিক দান, ইতিহাস এবং Backup-এর মূল হিসাবের নিয়ম রাখা হয়েছে।

## এই Desktop সংস্করণে আছে

- দৈনিক ক্যালকুলেটর: যোগ, বিয়োগ, গুণ, ভাগ, বন্ধনী ও শতকরা হিসাব।
- আগের Financial Manager: আয়, খরচ, মেইন সেভিংস, মাসিক খাত, লক্ষ্য, Transfer, Withdrawal এবং Donation।
- মাসভিত্তিক Category Budget এবং বাজেট অতিক্রমের সতর্কতা।
- মাসিক Reports, আগের মাসের সঙ্গে তুলনা এবং বর্তমান মাসের ব্যয়ের আনুমানিক forecast।
- Desktop sidebar ও বড় স্ক্রিনের জন্য layout।
- লোকাল SQLite database: অ্যাপের হিসাব Windows user profile-এ থাকে।
- JSON backup save/restore।
- AI Assistant screen: স্থানীয়ভাবে নির্ভুল আর্থিক query এবং CSV, JSON, XLSX file preview/import।
- Import-এর আগে duplicate ও ভুল তথ্য শনাক্ত করা হয়। Import করলে পুরোনো রেকর্ড মুছে যায় না।
- নিয়মিত ব্যবহারের জন্য ইন্টারনেট লাগে না।

## গুরুত্বপূর্ণ সীমা

এই প্রথম Desktop build-এ AI Assistant হলো **offline command assistant**। এটি অ্যাপের নির্দিষ্ট আর্থিক ফাংশন চালিয়ে হিসাব দেয় এবং ফাইল Import করে। পূর্ণ generative Bangla/English Local Language Model এখনো যুক্ত করা হয়নি। সেই মডেল যুক্ত করতে হলে তোমার Laptop-এর RAM/CPU মেপে আলাদা quantized model নির্বাচন ও পরীক্ষা করতে হবে। এই অ্যাপ কোনো paid API বা cloud AI-তে আর্থিক তথ্য পাঠায় না। Database স্থানীয় হলেও এই build-এ database encryption বা application PIN এখনো নেই। JSON backup-ও plain text; সংবেদনশীল backup encrypted drive-এ রাখবে।

## Windows installer তৈরি

Windows `.exe` বানানোর সবচেয়ে সহজ উপায় GitHub Actions:

1. এই ফোল্ডারের সব ফাইল GitHub repository-তে আপলোড করো।
2. Repository-র default branch-এর নাম `main` রাখো এবং Actions চালু রাখো।
3. `main` branch-এ push করলে Actions থেকে **Amar-Hisab-Windows-Installer** artifact পাওয়া যাবে।
4. সাধারণ `main` push-এ শুধু Workflow Artifact তৈরি হবে। স্থায়ী Release বানাতে version tag push করো, যেমন `v1.0.0`; আলাদা GitHub Release step `.exe` যুক্ত করবে।
5. GitHub Release থেকে `Amar-Hisab-Setup-1.0.0.exe` ডাউনলোড করে Windows-এ install করো।

Tag push করার উদাহরণ:

```bash
git tag v1.0.0
git push origin v1.0.0
```

এই repository package Windows x64 installer তৈরি করে। Installer code-signed নয়, তাই Windows SmartScreen unknown publisher সতর্কতা দেখাতে পারে। নিজের GitHub repository থেকে প্রকাশিত build ব্যবহার করো।

## নিজের কম্পিউটারে চালানো

Node.js 22 বা পরের LTS সংস্করণ ইনস্টল করে project folder-এ চালাও:

```bash
npm install
npm start
```

Windows installer build:

```bash
npm run dist:win
```

## ডেটা কোথায় থাকে

মূল হিসাব SQLite database-এ Electron-এর user data folder-এ থাকে। অ্যাপের UI থেকে **ইতিহাস ও ব্যাকআপ → ব্যাকআপ ফাইল নামান** ব্যবহার করে নিয়মিত JSON backup রাখবে। অ্যাপ uninstall করলেও user data সাধারণত আলাদা থাকে; তবু backup ছাড়া একমাত্র কপি হিসেবে কোনো ডেটা রাখবে না।

## Mobile file import format

AI Assistant → **ফাইল Import করুন** থেকে CSV, JSON অথবা XLSX ফাইল দিতে পারবে। ফাইলের প্রথম row-তে header রাখবে। এই নামগুলো গ্রহণ করা হয়:

| Field | Accepted header examples |
|---|---|
| Date | `date`, `তারিখ`, `transaction_date` |
| Amount | `amount`, `amt`, `টাকা`, `পরিমাণ`, `খরচ` |
| Category | `category`, `cat`, `খাত`, `ক্যাটাগরি` |
| Note | `note`, `description`, `নোট`, `বিবরণ` |
| Type (optional) | `type`, `ধরন`; খরচ হলে `expense` বা `খরচ` |

Category না থাকলে `অন্যান্য` হবে। Date ও Amount অবশ্যই থাকতে হবে। Type দেওয়া থাকলে শুধু expense rows import হবে। প্রতিটি মোবাইল রেকর্ডে আলাদা `id` রাখলে একই ফাইল আবার Import করার সময় আরও নির্ভুল duplicate check হবে।

Example JSON:

```json
{
  "format": "amar-hisab-mobile-export",
  "version": 1,
  "transactions": [
    {
      "date": "2026-12-01",
      "type": "expense",
      "amount": 120,
      "category": "খাবার",
      "note": "দুপুরের খাবার"
    }
  ]
}
```

Import process পুরোনো ডেটা replace করে না। একই date, amount, category ও note থাকলে duplicate হিসেবে চিহ্নিত করে। Preview দেখে নিজে Import অনুমোদন করতে হবে।

## Backup restore বনাম Monthly import

- **Backup restore**: পুরোনো সম্পূর্ণ অ্যাপের JSON backup ফিরিয়ে আনার জন্য। এটি বর্তমান ডেটা replace করে, তাই আগে আলাদা backup রাখবে।
- **AI monthly import**: নতুন মোবাইলের খরচ যোগ করার জন্য। এটি কেবল নতুন expense record যোগ করে; পুরোনো ডেটা replace করে না।

## Phase 2

পরের ধাপে Android data-entry app তৈরি হবে। তার export schema এই Desktop import format-এর সঙ্গে মিলিয়ে দেওয়া হবে।
