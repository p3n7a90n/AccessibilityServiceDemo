package com.example.backgroundactivity;

import android.util.Log;
import java.util.ArrayList;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class DataSender {
    private List<TelemetryEvents> eventLogs = new ArrayList<>();

    public void addLog(TelemetryEvents log) {
        eventLogs.add(log);
        Log.d("LogSender", "Log added:");
    }

    public void sendLogsToServer() {
        if (eventLogs.isEmpty()) {
            Log.d("LogSender", "No logs to send");
            return;
        }

        ApiService apiService = ApiClient.getApiService();
        TelemetryData data = new TelemetryData(eventLogs);

        Call<Void> call = apiService.sendLogs(data);
        call.enqueue(new Callback<Void>() {
            @Override
            public void onResponse(Call<Void> call, Response<Void> response) {
                if (response.isSuccessful()) {
                    Log.d("LogSender", "Logs sent successfully");
                    eventLogs.clear();
                } else {
                    Log.e("LogSender",response.toString());
                    Log.e("LogSender", "Failed to send logs: " + response.code());
                }
            }

            @Override
            public void onFailure(Call<Void> call, Throwable t) {
                Log.e("LogSender", "Error sending logs: " + t.getMessage());
            }
        });
    }
}
