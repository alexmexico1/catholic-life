CATHOLIC LIFE - FRONTEND ROUTE UPDATE

This update adds reusable, responsive frontend screens for:
Bible, Holy Mass, Catholic Radio, Saints & Feasts, Catholic Teachings,
Catholic Audio, Novenas, Stations of the Cross, Catholic Events,
Prayer Intentions, Church News, Profile and Settings.

It preserves the existing Home, Explore, Calendar, Prayers, Rosary,
and Divine Mercy screens.

Install from the root of your existing Expo project:

unzip -o ~/Downloads/catholiclife-frontend-update.zip -d .
npx expo export --platform web

The new screens use preview content and local UI interactions only.
Live streams, licensed readings/audio, account services, notifications,
and community moderation still require their real integrations.
