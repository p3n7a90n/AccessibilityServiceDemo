package com.example.backgroundactivity;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.POST;

public interface ApiService {


    @POST("/telemetry-data")
    Call<Void> sendLogs(@Body TelemetryData telemetryData);

}
