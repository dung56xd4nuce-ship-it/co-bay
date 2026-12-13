package com.dungnt.loanthememe;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * (7.5) Nút trong game theo góp ý đợt thử kín:
 *  - share: mở bảng chia sẻ của Android với lời giới thiệu + đường dẫn Google Play;
 *  - rate:  mở trang game trên ứng dụng Google Play (không có thì mở bằng trình duyệt);
 *  - exit:  đóng game (gọi sau khi người chơi xác nhận "Exit the game?").
 */
@CapacitorPlugin(name = "AppTools")
public class AppToolsPlugin extends Plugin {

    @PluginMethod
    public void share(PluginCall call) {
        final String text = call.getString("text", "");
        final String title = call.getString("title", "Share");
        final Activity act = getActivity();
        if (act == null) { call.reject("no activity"); return; }
        act.runOnUiThread(() -> {
            try {
                Intent send = new Intent(Intent.ACTION_SEND);
                send.setType("text/plain");
                send.putExtra(Intent.EXTRA_TEXT, text);
                act.startActivity(Intent.createChooser(send, title));
                call.resolve();
            } catch (Exception e) {
                call.reject("share failed");
            }
        });
    }

    @PluginMethod
    public void rate(PluginCall call) {
        final Activity act = getActivity();
        if (act == null) { call.reject("no activity"); return; }
        final String pkg = act.getPackageName();
        act.runOnUiThread(() -> {
            try {
                Intent market = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg));
                market.setPackage("com.android.vending");
                act.startActivity(market);
                call.resolve();
            } catch (ActivityNotFoundException e) {
                try {
                    act.startActivity(new Intent(Intent.ACTION_VIEW,
                            Uri.parse("https://play.google.com/store/apps/details?id=" + pkg)));
                    call.resolve();
                } catch (Exception e2) {
                    call.reject("no store");
                }
            }
        });
    }

    @PluginMethod
    public void exit(PluginCall call) {
        final Activity act = getActivity();
        call.resolve();
        if (act != null) act.runOnUiThread(act::finish);
    }
}
