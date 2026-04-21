# Google Play Store Publishing Guide 🚀

To get **Travor Movies** on the Google Play Store, you need to convert this web app into a "Trusted Web Activity" (TWA). This allows your website to be listed as a real app.

## Step 1: Requirements
1.  **Google Play Developer Account**: You need to register at [play.google.com/console](https://play.google.com/console/signup). (There is a one-time fee of ~$25).
2.  **App Verification**: Your website must be live and secure (HTTPS).

## Step 2: Convert to Android App (.aab)
Since this is a Progressive Web App (PWA), you can use a tool called **Bubblewrap** to generate the Google Play package automatically:

1.  Go to [PWABuilder.com](https://www.pwabuilder.com/).
2.  Paste your app's live URL: `https://ais-pre-vo3mlofgf3kacidl7yi6px-246147604851.europe-west2.run.app`
3.  Click **"Package for Stores"**.
4.  Choose **Android**.
5.  Click **"Generate Package"**.
6.  Download the **.aab** file.

## Step 3: Link your Website (Digital Asset Links)
The Play Store needs to know that you own the website.
1.  In the download from PWABuilder, you will find a file named `assetlinks.json`.
2.  Upload this to your website at: `/.well-known/assetlinks.json`

## Step 4: Upload to Google Play Console
1.  Open your Google Play Console.
2.  Create a new App named **"Travor Movies"**.
3.  Upload the **.aab** file you downloaded.
4.  Fill in the descriptions, images, and privacy policy.
5.  Submit for review!

## Need Help?
- **Privacy Policy**: You will need a simple privacy policy page. I can create one for you if you'd like!
- **Icons**: Ensure your icons are high resolution (I've set up placeholders for now).

---
*Note: As an AI, I can prepare the code and the manifest perfectly, but only a human with a Developer Account can perform the final upload to Google's official store.*
