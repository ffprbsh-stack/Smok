package com.clear.smoketracker;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.SystemClock;
import android.widget.RemoteViews;

import org.json.JSONObject;

/** Home-screen widget: live smoke-free timer plus one-tap "Beat craving" / "Smoked 1" buttons. */
public class BreavoWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) {
            update(context, manager, id);
        }
    }

    static void update(Context context, AppWidgetManager manager, int widgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.breavo_widget);
        long now = System.currentTimeMillis();
        long lastSmoke = now;
        String title = "SMOKE-FREE FOR";
        String sub = "Tap to open Breavo";
        try {
            // Written by the app (Capacitor Preferences) every time something is logged.
            SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
            String raw = prefs.getString("breavo.widget", null);
            if (raw != null) {
                JSONObject o = new JSONObject(raw);
                lastSmoke = o.optLong("lastSmoke", now);
                title = o.optString("title", title);
                sub = o.optString("sub", sub);
            }
        } catch (Exception ignored) {
            // Fall back to defaults if the snapshot is missing or unreadable.
        }
        long elapsed = Math.max(0, now - lastSmoke);
        views.setChronometer(R.id.chrono, SystemClock.elapsedRealtime() - elapsed, null, true);
        views.setTextViewText(R.id.title, title);
        views.setTextViewText(R.id.sub, sub);
        views.setOnClickPendingIntent(R.id.root, link(context, "breavo://open", 1));
        views.setOnClickPendingIntent(R.id.btn_craving, link(context, "breavo://log/craving", 2));
        views.setOnClickPendingIntent(R.id.btn_smoke, link(context, "breavo://log/smoke", 3));
        manager.updateAppWidget(widgetId, views);
    }

    private static PendingIntent link(Context context, String uri, int requestCode) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(uri));
        intent.setPackage(context.getPackageName());
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, BreavoWidget.class));
        for (int id : ids) {
            update(context, manager, id);
        }
    }
}
