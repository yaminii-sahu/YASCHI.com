const { db } = require('../db/database');

const SettingsModel = {
    getHero: () => {
        const row = db.prepare("SELECT * FROM hero_settings WHERE id = 'default'").get();
        if (!row) return null;
        return {
            videoSrc: row.video_url,
            fallbackImage: row.fallback_image,
            title: row.heading,
            subtitle: row.subtitle,
            buttonText: row.button_text,
            buttonLink: row.button_link,
            updatedAt: row.updated_at
        };
    },

    updateHero: (data) => {
        db.prepare(`
            UPDATE hero_settings SET
                video_url = COALESCE(?, video_url),
                fallback_image = COALESCE(?, fallback_image),
                heading = COALESCE(?, heading),
                subtitle = COALESCE(?, subtitle),
                button_text = COALESCE(?, button_text),
                button_link = COALESCE(?, button_link),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = 'default'
        `).run(data.videoSrc, data.fallbackImage, data.title, data.subtitle, data.buttonText, data.buttonLink);

        return SettingsModel.getHero();
    }
};

module.exports = SettingsModel;
