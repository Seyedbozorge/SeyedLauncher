package com.seyed.launcher

import android.webkit.JavascriptInterface
import android.widget.Toast

class SampBridge(
    private val activity: MainActivity
) {

    @JavascriptInterface
    fun connectToSamp(
        ip: String,
        port: Int
    ) {
        activity.runOnUiThread {

            Toast.makeText(
                activity,
                "Seyed Launcher → $ip:$port",
                Toast.LENGTH_SHORT
            ).show()

        }
    }
}