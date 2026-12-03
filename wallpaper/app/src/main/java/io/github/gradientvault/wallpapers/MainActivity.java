package io.github.gradientvault.wallpapers;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.WallpaperManager;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.Shader;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.provider.MediaStore;
import android.text.InputFilter;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.GridView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.IOException;
import java.io.ByteArrayOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final int BACKGROUND = 0xff13151b;
    private static final int SURFACE = 0xff242733;
    private static final int TEXT = 0xfff1f2f7;
    private static final int MUTED = 0xffb8bbcc;
    private static final int ACCENT = 0xff9aa7ff;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final List<Preset> solids = new ArrayList<>();
    private final List<Preset> gradients = new ArrayList<>();
    private boolean showGradients;
    private Preset active;
    private boolean busy;

    private record Preset(String name, String type, int angle, int[] colors) {}

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        try (var input = getAssets().open("catalog.json")) {
            ByteArrayOutputStream asset = new ByteArrayOutputStream();
            byte[] buffer = new byte[4096];
            for (int count; (count = input.read(buffer)) != -1;) asset.write(buffer, 0, count);
            JSONObject data = new JSONObject(new String(asset.toByteArray(), StandardCharsets.UTF_8));
            readPresets(data.getJSONArray("solids"), solids);
            readPresets(data.getJSONArray("gradients"), gradients);
        } catch (Exception error) {
            toast("Could not open the wallpaper catalog");
        }
        catalog();
    }

    private void readPresets(JSONArray data, List<Preset> target) throws Exception {
        for (int index = 0; index < data.length(); index++) {
            JSONObject item = data.getJSONObject(index);
            JSONArray values = item.getJSONArray("colors");
            int[] colors = new int[values.length()];
            for (int i = 0; i < colors.length; i++) colors[i] = Color.parseColor(values.getString(i));
            target.add(new Preset(item.getString("name"), item.getString("type"), item.getInt("angle"), colors));
        }
    }

    private void catalog() {
        active = null;
        LinearLayout root = frame();
        root.addView(label("Gradient Vault Wallpapers", 25, TEXT));
        root.addView(label("Choose a solid color or a gradient.", 15, MUTED));
        LinearLayout tabs = row();
        tabs.addView(button("Colors", !showGradients, v -> { showGradients = false; catalog(); }), weight());
        tabs.addView(button("Gradients", showGradients, v -> { showGradients = true; catalog(); }), weight());
        root.addView(tabs);
        root.addView(button("Custom color", false, v -> chooseColor("#3478F6", color ->
            preview(new Preset(hex(color), "solid", 0, new int[]{color})))));
        List<Preset> items = showGradients ? gradients : solids;
        GridView grid = new GridView(this);
        grid.setNumColumns(GridView.AUTO_FIT);
        grid.setColumnWidth(dp(105));
        grid.setHorizontalSpacing(dp(8));
        grid.setVerticalSpacing(dp(8));
        grid.setStretchMode(GridView.STRETCH_COLUMN_WIDTH);
        grid.setAdapter(new BaseAdapter() {
            @Override public int getCount() { return items.size(); }
            @Override public Preset getItem(int position) { return items.get(position); }
            @Override public long getItemId(int position) { return position; }
            @Override public View getView(int position, View recycled, ViewGroup parent) {
                Tile tile = recycled instanceof Tile old ? old : new Tile();
                tile.bind(getItem(position));
                return tile;
            }
        });
        grid.setOnItemClickListener((parent, view, position, id) -> preview(items.get(position)));
        root.addView(grid, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(button("Privacy policy", false, v -> {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://gradientvault.github.io/wallpapers/privacy/")));
            } catch (android.content.ActivityNotFoundException error) {
                toast("Could not open the privacy policy");
            }
        }));
    }

    private void preview(Preset preset) {
        active = preset;
        LinearLayout root = frame();
        root.addView(button("Back to catalog", false, v -> catalog()));
        root.addView(label(preset.name(), 23, TEXT));
        ScrollView scroll = new ScrollView(this);
        LinearLayout content = column();
        scroll.addView(content);
        Artwork sample = new Artwork();
        sample.setPreset(preset);
        var metrics = getResources().getDisplayMetrics();
        int height = Math.min(metrics.heightPixels / 2, dp(440));
        int width = Math.min(metrics.widthPixels - dp(32), height * metrics.widthPixels / metrics.heightPixels);
        LinearLayout.LayoutParams previewSize = new LinearLayout.LayoutParams(width, height);
        previewSize.gravity = Gravity.CENTER_HORIZONTAL;
        content.addView(sample, previewSize);
        LinearLayout colors = row();
        for (int index = 0; index < preset.colors().length; index++) {
            final int stop = index;
            colors.addView(button(hex(preset.colors()[index]), false, view ->
                chooseColor(hex(active.colors()[stop]), color -> {
                    int[] updated = active.colors().clone();
                    updated[stop] = color;
                    preview(new Preset(updated.length == 1 ? hex(color) : "Custom gradient",
                        active.type(), active.angle(), updated));
                })), weight());
        }
        content.addView(colors);
        if (preset.type().equals("linear")) {
            TextView angle = label("Angle: " + preset.angle() + "°", 15, MUTED);
            content.addView(angle);
            SeekBar seek = new SeekBar(this);
            seek.setMax(360);
            seek.setProgress(preset.angle());
            seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
                @Override public void onProgressChanged(SeekBar bar, int value, boolean fromUser) {
                    if (!fromUser) return;
                    active = new Preset(active.name(), active.type(), value, active.colors());
                    angle.setText("Angle: " + value + "°");
                    sample.setPreset(active);
                }
                @Override public void onStartTrackingTouch(SeekBar bar) {}
                @Override public void onStopTrackingTouch(SeekBar bar) {}
            });
            content.addView(seek);
        }
        content.addView(button("Set wallpaper", true, v -> chooseScreen()));
        content.addView(button("Save PNG", false, v -> render(false, 0)));
        root.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
    }

    private void chooseScreen() {
        int home = WallpaperManager.FLAG_SYSTEM;
        int lock = WallpaperManager.FLAG_LOCK;
        new AlertDialog.Builder(this).setTitle("Set wallpaper for")
            .setItems(new String[]{"Home screen", "Lock screen", "Both screens"},
                (dialog, choice) -> render(true, new int[]{home, lock, home | lock}[choice]))
            .show();
    }

    private void render(boolean apply, int flags) {
        if (busy || active == null) return;
        busy = true;
        Preset preset = active;
        int width = getResources().getDisplayMetrics().widthPixels;
        int height = getResources().getDisplayMetrics().heightPixels;
        float scale = Math.min(1f, 2560f / Math.max(width, height));
        worker.execute(() -> {
            String result;
            try {
                Bitmap bitmap = Bitmap.createBitmap(Math.round(width * scale), Math.round(height * scale), Bitmap.Config.ARGB_8888);
                try {
                    draw(new Canvas(bitmap), bitmap.getWidth(), bitmap.getHeight(), preset, new Paint());
                    if (apply) {
                        WallpaperManager manager = WallpaperManager.getInstance(this);
                        if (!manager.isWallpaperSupported() || !manager.isSetWallpaperAllowed()) {
                            throw new IOException("Wallpaper changes are restricted");
                        }
                        manager.setBitmap(bitmap, null, true, flags);
                    } else {
                        export(bitmap);
                    }
                    result = apply ? "Wallpaper applied" : "PNG saved in Pictures/Gradient Vault";
                } finally {
                    bitmap.recycle();
                }
            } catch (Exception error) {
                result = apply ? "Could not apply wallpaper on this device" : "Could not save PNG";
            }
            String message = result;
            runOnUiThread(() -> { busy = false; if (!isFinishing()) toast(message); });
        });
    }

    private void export(Bitmap bitmap) throws IOException {
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, "gradient-vault-" + System.currentTimeMillis() + ".png");
        values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        values.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Gradient Vault");
        values.put(MediaStore.Images.Media.IS_PENDING, 1);
        var resolver = getContentResolver();
        Uri uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
        if (uri == null) throw new IOException("Could not create image");
        try {
            try (OutputStream stream = resolver.openOutputStream(uri)) {
                if (stream == null || !bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)) {
                    throw new IOException("Could not write image");
                }
            }
            values.clear();
            values.put(MediaStore.Images.Media.IS_PENDING, 0);
            resolver.update(uri, values, null, null);
        } catch (IOException | RuntimeException error) {
            resolver.delete(uri, null, null);
            throw error;
        }
    }

    private static void draw(Canvas canvas, int width, int height, Preset preset, Paint paint) {
        if (preset.colors().length == 1) {
            canvas.drawColor(preset.colors()[0]);
            return;
        }
        Shader shader;
        if (preset.type().equals("radial")) {
            shader = new RadialGradient(0, 0, (float) Math.hypot(width, height), preset.colors(), null, Shader.TileMode.CLAMP);
        } else {
            double radians = Math.toRadians(preset.angle());
            float dx = (float) Math.sin(radians);
            float dy = (float) -Math.cos(radians);
            float reach = (Math.abs(dx) * width + Math.abs(dy) * height) / 2;
            shader = new LinearGradient(width / 2f - dx * reach, height / 2f - dy * reach,
                width / 2f + dx * reach, height / 2f + dy * reach, preset.colors(), null, Shader.TileMode.CLAMP);
        }
        paint.setShader(shader);
        canvas.drawRect(0, 0, width, height, paint);
        paint.setShader(null);
    }

    private void chooseColor(String initial, java.util.function.IntConsumer result) {
        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setFilters(new InputFilter[]{new InputFilter.LengthFilter(7)});
        input.setText(initial);
        input.setSelectAllOnFocus(true);
        AlertDialog dialog = new AlertDialog.Builder(this).setTitle("Color hex code")
            .setView(input).setNegativeButton("Cancel", null).setPositiveButton("Apply", null).create();
        dialog.setOnShowListener(ignored -> dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String value = input.getText().toString().trim().replaceFirst("^#", "");
            if (!value.matches("[0-9a-fA-F]{6}")) {
                input.setError("Enter six hex digits, for example 3478F6");
                return;
            }
            dialog.dismiss();
            result.accept(Color.parseColor("#" + value));
        }));
        dialog.show();
    }

    private LinearLayout frame() {
        LinearLayout root = column();
        root.setBackgroundColor(BACKGROUND);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(dp(16) + insets.getSystemWindowInsetLeft(),
                dp(12) + insets.getSystemWindowInsetTop(), dp(16) + insets.getSystemWindowInsetRight(),
                dp(12) + insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(root);
        return root;
    }

    private LinearLayout column() {
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        return layout;
    }

    private LinearLayout row() { return new LinearLayout(this); }
    private LinearLayout.LayoutParams weight() { return new LinearLayout.LayoutParams(0, -2, 1); }

    private TextView label(String value, int size, int color) {
        TextView view = new TextView(this);
        view.setText(value);
        view.setTextSize(size);
        view.setTextColor(color);
        view.setPadding(0, dp(5), 0, dp(7));
        return view;
    }

    private Button button(String value, boolean primary, View.OnClickListener listener) {
        Button view = new Button(this);
        view.setText(value);
        view.setAllCaps(false);
        view.setTextColor(primary ? BACKGROUND : TEXT);
        view.setBackgroundTintList(android.content.res.ColorStateList.valueOf(primary ? ACCENT : SURFACE));
        view.setOnClickListener(listener);
        return view;
    }

    private static String hex(int color) { return String.format(Locale.ROOT, "#%06X", 0xffffff & color); }
    private int dp(float value) { return Math.round(value * getResources().getDisplayMetrics().density); }
    private void toast(String message) { Toast.makeText(this, message, Toast.LENGTH_SHORT).show(); }

    @Override public void onBackPressed() {
        goBack();
    }

    private void goBack() {
        if (active != null) catalog();
        else finish();
    }

    @Override protected void onDestroy() {
        worker.shutdown();
        super.onDestroy();
    }

    private final class Artwork extends View {
        private final Paint paint = new Paint();
        private Preset preset;
        Artwork() {
            super(MainActivity.this);
            GradientDrawable outline = new GradientDrawable();
            outline.setColor(SURFACE);
            outline.setCornerRadius(dp(13));
            setBackground(outline);
            setClipToOutline(true);
        }
        void setPreset(Preset value) { preset = value; invalidate(); }
        @Override protected void onDraw(Canvas canvas) {
            if (preset != null && getWidth() > 0 && getHeight() > 0) {
                MainActivity.draw(canvas, getWidth(), getHeight(), preset, paint);
            }
        }
    }

    private final class Tile extends LinearLayout {
        private final Artwork artwork;
        private final TextView name;
        Tile() {
            super(MainActivity.this);
            setOrientation(VERTICAL);
            setPadding(dp(4), dp(4), dp(4), dp(4));
            artwork = new Artwork();
            addView(artwork, new LayoutParams(-1, dp(105)));
            name = label("", 13, MUTED);
            name.setGravity(Gravity.CENTER);
            name.setMaxLines(2);
            addView(name);
        }
        void bind(Preset item) { name.setText(item.name()); artwork.setPreset(item); }
    }
}
