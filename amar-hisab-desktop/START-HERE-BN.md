# শুরু করার আগে

এই প্যাকেজটি **প্রথম ধাপ: Laptop/Desktop app**। Android app এই প্যাকেজে নেই।

## GitHub-এ আপলোড

1. GitHub-এ নতুন repository খোলো, যেমন `amar-hisab-desktop`।
2. ZIP extract করো। GitHub Desktop থাকলে **File → Add Local Repository** দিয়ে ওই folder বেছে নাও। Git repository না থাকলে Create Repository করে Publish repository চাপো।
3. সব ফাইল ও folder commit/push করো। `.github/workflows/windows-build.yml` ফাইলটি অবশ্যই থাকতে হবে, কারণ সেটিই Windows installer তৈরি করে।
4. Repository-র **Actions** tab-এ `Build Windows installer` workflow সফল হলে Build artifact ডাউনলোড করা যাবে।
5. পরে `v1.0.0` tag তৈরি করে push করলে GitHub-এর **Releases**-এ `Amar-Hisab-Setup-1.0.0.exe` তৈরি হবে।

## Release tag

GitHub Codespaces বা Git Bash/Terminal-এ repository folder থেকে:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## কী কী এখনই ব্যবহার করা যাবে

- আগের হিসাবের নিয়মসহ Dashboard, Income, Expense, Savings, Donation, History ও Backup।
- Calculator।
- CSV, JSON ও XLSX Import Preview এবং approved import।
- SQLite-based local save।

## এখনো অসম্পূর্ণ

- পূর্ণ generative offline Bangla/English model integration।
- নতুন Android daily-entry app।
- পুরোনো অ্যাপের বাস্তব backup নিয়ে migration test।

**প্রথমবার ব্যবহারের আগে একটি test backup দিয়ে Import/Restore পরীক্ষা করবে। নিজের আসল আর্থিক ডেটা দেওয়ার আগে backup রাখবে।**
