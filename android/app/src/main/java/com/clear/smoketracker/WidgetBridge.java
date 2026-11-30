package com.clear.smoketracker;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the web app ask Android to redraw the home-screen widget after a change. */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridge extends Plugin {

    @PluginMethod
    public void refresh(PluginCall call) {
        BreavoWidget.refreshAll(getContext());
        call.resolve();
    }
}
