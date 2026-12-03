package io.github.gradientvault.hueweft;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final int BACKGROUND = 0xff121525;
    private static final int PANEL = 0xee212439;
    private static final int EMPTY = 0xff343951;
    private static final int TEXT = 0xfffff1df;
    private static final int MUTED = 0xffcbc6e0;
    private static final int ACCENT = 0xffb7a4ff;
    private static final String FIRST_RECIPE = "Use one drop of Coral and one of Cream, then tap Check mix.";
    private final Map<String, Bitmap> artwork = new HashMap<>();
    private final List<Integer> drops = new ArrayList<>();
    private SharedPreferences progress;
    private int round;
    private boolean playing;
    private TextView mixSwatch;
    private TextView moves;
    private TextView feedback;
    private Button check;
    private Button undo;
    private Button clear;
    private final List<Button> paintButtons = new ArrayList<>();

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        progress = getSharedPreferences("hueweft-progress", MODE_PRIVATE);
        round = Math.max(0, Math.min(Puzzle.rounds(), progress.getInt("round", 0)));
        if (round < Puzzle.rounds()) {
            for (char value : progress.getString("drops", "").toCharArray()) {
                int index = value - '0';
                if (index >= 0 && index < Puzzle.NAMES.length && drops.size() < Puzzle.budget(round)) {
                    drops.add(index);
                }
            }
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        home();
    }

    private void home() {
        playing = false;
        LinearLayout content = screen("dusk.png");
        panelText(content, "Hueweft", "Color Puzzle");
        ImageView cover = art("cover.png");
        cover.setScaleType(ImageView.ScaleType.CENTER_CROP);
        cover.setBackground(shape(PANEL, 17));
        cover.setClipToOutline(true);
        addSpaced(content, cover, dp(170));
        TextView description = label("Mix the target shade, then watch each solved tile become part of a gradient mosaic.", 16, MUTED);
        addSpaced(content, description, -2);
        String primary = round == 0 ? "Start weaving" : round == Puzzle.rounds() ? "View mosaics" : "Continue puzzle";
        addSpaced(content, button(primary, true, view -> {
            if (round == Puzzle.rounds()) gallery();
            else puzzle("");
        }), -2);
        addSpaced(content, label(round + " of " + Puzzle.rounds() + " tiles woven", 14, MUTED), -2);
        if (round >= Puzzle.CHAPTER_SIZE && round < Puzzle.rounds()) {
            addSpaced(content, button("View completed mosaics", false, view -> gallery()), -2);
        }
        if (round > 0 || !drops.isEmpty()) {
            addSpaced(content, button("Start over", false, view ->
                new AlertDialog.Builder(this).setTitle("Start a new mosaic?")
                    .setMessage("This will clear the tiles and current mix on this device.")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Start over", (dialog, which) -> {
                        round = 0;
                        drops.clear();
                        save();
                        puzzle("");
                    }).show()), -2);
        }
    }

    private void puzzle(String notice) {
        playing = true;
        int chapter = round / Puzzle.CHAPTER_SIZE;
        int tile = round % Puzzle.CHAPTER_SIZE;
        LinearLayout content = screen(chapterArt(chapter));
        LinearLayout header = row();
        header.addView(label(Puzzle.CHAPTERS[chapter], 27, TEXT), weight());
        header.addView(button("Home", false, view -> home()));
        content.addView(header);
        content.addView(label("Chapter " + (chapter + 1) + " of " + Puzzle.CHAPTERS.length
            + " | Tile " + (tile + 1) + " of " + Puzzle.CHAPTER_SIZE, 14, MUTED));
        addSpaced(content, mosaic(chapter), -2);

        LinearLayout board = panel();
        LinearLayout comparison = row();
        comparison.addView(swatch("Target", Puzzle.target(round)), weight());
        mixSwatch = swatch("Your mix", EMPTY);
        comparison.addView(mixSwatch, weight());
        board.addView(comparison);
        moves = label("", 14, MUTED);
        board.addView(moves);

        paintButtons.clear();
        for (int start = 0; start < Puzzle.NAMES.length; start += 2) {
            LinearLayout colors = row();
            for (int index = start; index < start + 2; index++) {
                final int color = index;
                Button choice = button(Puzzle.NAMES[index], false, view -> addDrop(color));
                choice.setTextColor(index == 1 ? 0xffffffff : BACKGROUND);
                choice.setBackgroundTintList(ColorStateList.valueOf(Puzzle.paintColor(index)));
                choice.setContentDescription("Add one drop of " + Puzzle.NAMES[index]);
                paintButtons.add(choice);
                colors.addView(choice, weight());
            }
            board.addView(colors);
        }

        LinearLayout tools = row();
        undo = button("Undo", false, view -> {
            drops.remove(drops.size() - 1);
            update("Last drop removed.");
        });
        clear = button("Clear", false, view -> {
            drops.clear();
            update("Mix cleared.");
        });
        tools.addView(undo, weight());
        tools.addView(clear, weight());
        tools.addView(button("Hint", false, view ->
            feedback.setText(Puzzle.nextDropHint(round, drops))), weight());
        board.addView(tools);
        check = button("Check mix", true, view -> checkMix());
        board.addView(check);
        feedback = label("", 15, MUTED);
        feedback.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        board.addView(feedback);
        addSpaced(content, board, -2);
        String instruction = round == 0
            ? FIRST_RECIPE
            : "Tap the colors to match the target. You can add the same color more than once.";
        update(notice.isEmpty() ? instruction : notice);
    }

    private void addDrop(int color) {
        if (drops.size() >= Puzzle.budget(round)) return;
        drops.add(color);
        update(drops.size() == Puzzle.budget(round) ? "Compare the swatches, then check your mix." : "");
    }

    private void update(String notice) {
        int count = drops.size();
        int budget = Puzzle.budget(round);
        styleSwatch(mixSwatch, count == 0 ? "Your mix" : "Your mix: " + hex(Puzzle.mix(drops)),
            count == 0 ? EMPTY : Puzzle.mix(drops));
        StringBuilder recipe = new StringBuilder();
        for (int color : drops) {
            if (recipe.length() > 0) recipe.append(" + ");
            recipe.append(Puzzle.NAMES[color]);
        }
        moves.setText(count + " / " + budget + " drops" + (count == 0 ? "" : " | " + recipe));
        feedback.setText(round == 0 && notice.isEmpty() ? FIRST_RECIPE : notice);
        for (Button button : paintButtons) {
            button.setEnabled(count < budget);
            button.setAlpha(count < budget ? 1f : .55f);
        }
        undo.setEnabled(count > 0);
        clear.setEnabled(count > 0);
        check.setEnabled(count > 0);
        save();
    }

    private void checkMix() {
        if (drops.isEmpty()) return;
        int actual = Puzzle.mix(drops);
        int target = Puzzle.target(round);
        if (!Puzzle.matches(target, actual)) {
            feedback.setText(round == 0
                ? "Tap Clear to start the mix again. " + FIRST_RECIPE
                : Puzzle.hint(target, actual));
            return;
        }
        int chapter = round / Puzzle.CHAPTER_SIZE;
        round++;
        drops.clear();
        save();
        if (round % Puzzle.CHAPTER_SIZE == 0) summary(chapter);
        else puzzle("Match! A new tile joined your mosaic.");
    }

    private void summary(int chapter) {
        playing = true;
        LinearLayout content = screen(chapterArt(chapter));
        panelText(content, Puzzle.CHAPTERS[chapter] + " complete",
            round == Puzzle.rounds() ? "You wove every mosaic." : "All six shades are in place.");
        addSpaced(content, mosaic(chapter), -2);
        addSpaced(content, button("View completed mosaics", false, view -> gallery()), -2);
        if (round < Puzzle.rounds()) {
            addSpaced(content, button("Start " + Puzzle.CHAPTERS[chapter + 1], true, view -> puzzle("")), -2);
        }
        addSpaced(content, button("Home", round == Puzzle.rounds(), view -> home()), -2);
    }

    private void gallery() {
        playing = true;
        LinearLayout content = screen("dusk.png");
        int complete = round / Puzzle.CHAPTER_SIZE;
        panelText(content, "Your mosaics", complete + " of " + Puzzle.CHAPTERS.length + " chapters complete");
        content.addView(button("Home", false, view -> home()));
        for (int chapter = 0; chapter < complete; chapter++) {
            addSpaced(content, label(Puzzle.CHAPTERS[chapter], 18, TEXT), -2);
            addSpaced(content, mosaic(chapter), -2);
        }
    }

    private LinearLayout mosaic(int chapter) {
        int first = chapter * Puzzle.CHAPTER_SIZE;
        LinearLayout holder = panel();
        for (int start = 0; start < Puzzle.CHAPTER_SIZE; start += 3) {
            LinearLayout line = row();
            for (int offset = start; offset < start + 3; offset++) {
                int index = first + offset;
                boolean solved = index < round;
                FrameLayout tile = new FrameLayout(this);
                tile.setBackground(shape(solved ? Puzzle.target(index) : EMPTY, 9));
                tile.setClipToOutline(true);
                if (solved) {
                    ImageView texture = art("tile.png");
                    texture.setScaleType(ImageView.ScaleType.FIT_XY);
                    texture.setAlpha(.13f);
                    tile.addView(texture, new FrameLayout.LayoutParams(-1, -1));
                } else if (index == round) {
                    GradientDrawable border = shape(EMPTY, 9);
                    border.setStroke(dp(2), ACCENT);
                    tile.setBackground(border);
                }
                tile.setContentDescription("Tile " + (offset + 1) + (solved ? " solved" : index == round ? " current" : " locked"));
                tile.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);
                LinearLayout.LayoutParams size = new LinearLayout.LayoutParams(0, dp(38), 1);
                size.setMargins(dp(3), dp(3), dp(3), dp(3));
                line.addView(tile, size);
            }
            holder.addView(line);
        }
        return holder;
    }

    private LinearLayout screen(String backdrop) {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BACKGROUND);
        ImageView background = art(backdrop);
        background.setScaleType(ImageView.ScaleType.CENTER_CROP);
        background.setAlpha(.55f);
        root.addView(background, new FrameLayout.LayoutParams(-1, -1));
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        root.addView(scroll, new FrameLayout.LayoutParams(-1, -1));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            scroll.setPadding(insets.getSystemWindowInsetLeft() + dp(16),
                insets.getSystemWindowInsetTop() + dp(12),
                insets.getSystemWindowInsetRight() + dp(16),
                insets.getSystemWindowInsetBottom() + dp(12));
            return insets;
        });
        LinearLayout content = column();
        scroll.addView(content);
        setContentView(root);
        root.requestApplyInsets();
        return content;
    }

    private ImageView art(String file) {
        Bitmap bitmap = artwork.get(file);
        if (bitmap == null) {
            try (var input = getAssets().open(file)) {
                BitmapFactory.Options options = new BitmapFactory.Options();
                options.inSampleSize = file.equals("tile.png") ? 4 : 2;
                bitmap = BitmapFactory.decodeStream(input, null, options);
                if (bitmap != null) artwork.put(file, bitmap);
            } catch (IOException ignored) {
                // A missing image leaves the solid screen background in place.
            }
        }
        ImageView image = new ImageView(this);
        if (bitmap != null) image.setImageDrawable(new BitmapDrawable(getResources(), bitmap));
        image.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        return image;
    }

    private String chapterArt(int chapter) { return chapter % 2 == 0 ? "dusk.png" : "reef.png"; }
    private void panelText(LinearLayout parent, String title, String detail) {
        TextView heading = label(title, 32, TEXT);
        heading.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        parent.addView(heading);
        parent.addView(label(detail, 15, MUTED));
    }

    private TextView swatch(String name, int color) {
        TextView view = label("", 14, TEXT);
        view.setMinHeight(dp(88));
        view.setGravity(Gravity.CENTER);
        styleSwatch(view, name.equals("Target") ? name + ": " + hex(color) : name, color);
        return view;
    }

    private void styleSwatch(TextView view, String name, int color) {
        view.setText(name);
        view.setBackground(shape(color, 12));
        double light = ((color >> 16) & 255) * .299 + ((color >> 8) & 255) * .587 + (color & 255) * .114;
        view.setTextColor(light > 128 ? 0xff101222 : 0xffffffff);
    }

    private Button button(String title, boolean primary, View.OnClickListener action) {
        Button button = new Button(this);
        button.setAllCaps(false);
        button.setText(title);
        button.setTextColor(primary ? BACKGROUND : TEXT);
        button.setBackgroundTintList(ColorStateList.valueOf(primary ? ACCENT : EMPTY));
        button.setOnClickListener(action);
        return button;
    }

    private TextView label(String value, int size, int color) {
        TextView view = new TextView(this);
        view.setText(value);
        view.setTextSize(size);
        view.setTextColor(color);
        view.setPadding(dp(3), dp(5), dp(3), dp(5));
        return view;
    }

    private LinearLayout panel() {
        LinearLayout view = column();
        view.setPadding(dp(10), dp(8), dp(10), dp(8));
        view.setBackground(shape(PANEL, 16));
        return view;
    }

    private LinearLayout column() {
        LinearLayout view = new LinearLayout(this);
        view.setOrientation(LinearLayout.VERTICAL);
        return view;
    }

    private LinearLayout row() {
        LinearLayout view = new LinearLayout(this);
        view.setGravity(Gravity.CENTER_VERTICAL);
        return view;
    }

    private LinearLayout.LayoutParams weight() {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, -2, 1);
        params.setMargins(dp(3), 0, dp(3), 0);
        return params;
    }

    private void addSpaced(LinearLayout parent, View child, int height) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, height);
        params.topMargin = dp(9);
        parent.addView(child, params);
    }

    private GradientDrawable shape(int color, int radius) {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(color);
        drawable.setCornerRadius(dp(radius));
        return drawable;
    }

    private int dp(float value) { return Math.round(value * getResources().getDisplayMetrics().density); }
    private String hex(int color) { return String.format(java.util.Locale.ROOT, "#%06X", color & 0xffffff); }
    private void save() {
        StringBuilder value = new StringBuilder();
        for (int drop : drops) value.append(drop);
        progress.edit().putInt("round", round).putString("drops", value.toString()).apply();
    }

    @Override public void onBackPressed() { goBack(); }
    private void goBack() {
        if (playing) home();
        else finish();
    }
}
