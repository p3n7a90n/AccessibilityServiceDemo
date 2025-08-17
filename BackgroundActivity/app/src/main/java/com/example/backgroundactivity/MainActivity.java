package com.example.backgroundactivity;

import android.accessibilityservice.AccessibilityServiceInfo;
import android.app.AlertDialog;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.accessibility.AccessibilityManager;
import android.widget.Button;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends AppCompatActivity {

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        setContentView(R.layout.activity_main);

        Button allowPermission = findViewById(R.id.btnGrantAccessibilityPerm);

        allowPermission.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {

                startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
            }
        });


        Button showServicesButton = findViewById(R.id.btnShowEnabledServices);
        showServicesButton.setOnClickListener(view -> showEnabledServicesPopup());


    }

    private void showEnabledServicesPopup() {
        // Get the AccessibilityManager system service.
        AccessibilityManager accessibilityManager = (AccessibilityManager) getSystemService(Context.ACCESSIBILITY_SERVICE);

        // Get the list of enabled accessibility services.
        // We use AccessibilityServiceInfo.FEEDBACK_GENERIC to get a list of all services.
        List<AccessibilityServiceInfo> enabledServices = accessibilityManager.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_GENERIC);

        // Use a list to store the user-friendly app names.
        List<String> serviceNames = new ArrayList<>();

        // Iterate through the list of enabled services.
        for (AccessibilityServiceInfo serviceInfo : enabledServices) {
            // Get the package name of the app that provides this service.
            String packageName = serviceInfo.getResolveInfo().serviceInfo.packageName;
            try {
                // Get the application label from the package manager.
                String appLabel = (String) getPackageManager().getApplicationLabel(
                        getPackageManager().getApplicationInfo(packageName, 0)
                );
                serviceNames.add(appLabel);
            } catch (PackageManager.NameNotFoundException e) {
                // In case the package is not found, use the package name as a fallback.
                serviceNames.add(packageName);
            }
        }

        // Build the dialog title and message based on the results.
        String title = "Enabled Accessibility Services";
        String message;
        if (!serviceNames.isEmpty()) {
            message = String.join("\n", serviceNames);
        } else {
            message = "No enabled accessibility services found.";
        }

        // Create and show an AlertDialog to display the list of services.
        new AlertDialog.Builder(this)
                .setTitle(title)
                .setMessage(message)
                .setPositiveButton("OK", (dialog, which) -> dialog.dismiss())
                .show();
    }

}
