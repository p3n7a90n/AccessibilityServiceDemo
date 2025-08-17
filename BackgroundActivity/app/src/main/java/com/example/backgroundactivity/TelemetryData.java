package com.example.backgroundactivity;

import java.util.List;

public class TelemetryData {

    private List<TelemetryEvents> data;

    public TelemetryData(List<TelemetryEvents> data) {
        this.data = data;
    }

    public List<TelemetryEvents> getData() {
        return data;
    }

    public void setData(List<TelemetryEvents> data) {
        this.data = data;
    }

}
