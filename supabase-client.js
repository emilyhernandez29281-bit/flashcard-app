(function () {
    "use strict";

    const SUPABASE_URL = "https://efudnnpyxmoajfiepczf.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_XiUpQmuH12m_a-6U8uHTlQ_wU5oBeE6";

    if (!window.supabase?.createClient) {
        throw new Error("The Supabase client library did not load.");
    }

    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        }
    );
})();
