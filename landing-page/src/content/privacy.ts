import type { LegalDoc } from './types';

export const privacy: LegalDoc = {
  title: 'Privacy Policy',
  lastUpdated: 'December 28, 2026',
  intro:
    'CastCreel is operated by TroutVale LLC, a Maryland limited liability company ("TroutVale," "we," "our," or "us"). We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and protect your information when you use the CastCreel mobile application.',
  sections: [
    {
      id: 'information-we-collect',
      heading: 'Information we collect',
      body: `### Account Information

When you register, we collect your email address, username, and password (stored as a secure hash).

### Location Data

We collect your GPS location when you log catches, browse the map, and during active fishing sessions. Location is used to record where catches were made, show nearby fishing spots, and pull local weather and conditions. We never sell your location data.

### Photos

When you log a catch, you may upload a photo. Photos are stored on our servers and may be analyzed by AI services with your permission, as described under AI photo analysis below.

### Fishing Activity

We collect data about your catches, fishing sessions, species caught, and fishing spots you visit. This data is used to power predictions, your personal fishing history, and community features.

### User Content

Posts, comments, and other content you share on the CastCreel feed are stored on our servers and visible to other users according to your privacy settings.

### Device Information

We collect basic device information including device type and operating system version for app functionality.`,
    },
    {
      id: 'how-we-use-it',
      heading: 'How we use your information',
      body: `- To provide and improve the CastCreel app
- To identify fish species from your catch photos using AI, with your permission
- To check that photos shared with others are safe to show
- To generate fishing forecasts and predictions
- To power social features including friends, groups, and the community feed
- To send push notifications about fishing conditions and activity (you can opt out in settings)
- To award badges and track your fishing progress
- To show your catches on the map (with your location fuzzed for privacy)`,
    },
    {
      id: 'ai-identification',
      heading: 'AI photo analysis',
      body: 'With your permission, CastCreel sends photos to Google (Gemini) or Anthropic (Claude). They are used to identify the fish in photos you choose to identify, and to check that photos you share with others are safe to show. The app asks before the first photo is sent. You can change your choice in Settings. If you decline, you can still log catches, and our team checks the photos you share.',
    },
    {
      id: 'location-privacy',
      heading: 'Location privacy',
      body: 'Catches you mark as public appear on the community map with your location randomized by up to 500 meters to protect your exact fishing spots. Only you can see your precise catch locations.',
    },
    {
      id: 'data-sharing',
      heading: 'Data sharing',
      body: `We do not sell your personal data. We do not share your data with advertisers. We share data only with:

- AI providers (Google, Anthropic), to identify fish and check shared photos, as described above
- Map, weather and tide services (CARTO, OpenStreetMap, Open-Meteo, RainViewer, USGS, NOAA, GEBCO, Amazon Web Services), which receive the map area or location you look at and your IP address, to draw maps and forecasts
- Resend, which delivers our emails, and Expo and Apple, which deliver notifications
- Apple and Google, if you choose to sign in with them
- PostHog, our analytics provider, which receives your user ID, email address, username and how you use the app, so we can improve it
- State wildlife agencies, which receive anonymous statistics such as how many fish of each species were caught in an area. They never receive your name, photos or exact spots, and we leave out groups too small to stay anonymous. You can turn this off in Settings under Fisheries research
- The company that hosts our servers
- Law enforcement if required by law

We require every company that handles personal data for us to protect it at least as well as this policy does.`,
    },
    {
      id: 'data-retention',
      heading: 'Data retention',
      body: 'We retain your account data for as long as your account is active. If you delete your account, your personal data is permanently deleted within 30 days. Some anonymized aggregate data (such as species counts by region) may be retained.',
    },
    {
      id: 'your-rights',
      heading: 'Your rights',
      body: `You have the right to:

- Access the data we hold about you
- Correct inaccurate data
- Delete your account and all associated data (available in Settings → Delete Account)
- Opt out of push notifications (available in Settings)
- Export your catch history (contact us)`,
    },
    {
      id: 'childrens-privacy',
      heading: "Children's privacy",
      body: 'CastCreel is not directed at children under 13. We do not knowingly collect data from children under 13.',
    },
    {
      id: 'changes',
      heading: 'Changes to this policy',
      body: 'We may update this Privacy Policy from time to time. We will notify you of significant changes via the app or email.',
    },
    {
      id: 'contact',
      heading: 'Contact',
      body: 'If you have questions about this Privacy Policy, contact us at privacy@castcreel.com.',
    },
  ],
};
