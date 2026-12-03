package io.github.gradientvault.hueweft;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

final class Puzzle {
    static final String[] NAMES = {"Coral", "Violet", "Aqua", "Cream"};
    private static final int[] PAINT = {0xfffa766b, 0xff7851ed, 0xff46d7c4, 0xffffefc4};
    static final String[] CHAPTERS = {
        "Dusk", "Reef", "First Light", "Sea Glass", "Iris", "Apricot",
        "Cloudbank", "Lagoon", "Wisteria", "Rose Quartz", "Tidepool",
        "Lavender Mist", "Orchid", "Warm Sands", "Blue Hour", "Coral Coast",
        "Moonstone", "Evening Glow", "Aurora", "Afterglow"
    };
    static final int CHAPTER_SIZE = 6;
    private static final int[][] INTRO_RECIPES = {
        {0, 3}, {0, 1}, {1, 3}, {0, 0, 1}, {1, 1, 3}, {0, 1, 3},
        {2, 3}, {1, 2}, {2, 2, 3}, {1, 2, 2}, {0, 2, 2, 3}, {1, 1, 2, 3}
    };
    private static final int[][] RECIPES = buildRecipes();

    private static int[][] buildRecipes() {
        int total = CHAPTERS.length * CHAPTER_SIZE;
        List<int[]> recipes = new ArrayList<>(total);
        List<Integer> targets = new ArrayList<>(total);
        for (int[] recipe : INTRO_RECIPES) {
            recipes.add(recipe);
            targets.add(mix(recipe));
        }
        Random order = new Random(20261203L);
        for (int size = 3; size <= 8 && recipes.size() < total; size++) {
            List<int[]> candidates = new ArrayList<>();
            for (int coral = 0; coral <= size; coral++) {
                for (int violet = 0; violet <= size - coral; violet++) {
                    for (int aqua = 0; aqua <= size - coral - violet; aqua++) {
                        int cream = size - coral - violet - aqua;
                        int[] counts = {coral, violet, aqua, cream};
                        int[] recipe = new int[size];
                        int offset = 0;
                        for (int color = 0; color < counts.length; color++) {
                            for (int count = 0; count < counts[color]; count++) recipe[offset++] = color;
                        }
                        if (recipe[0] != recipe[size - 1]) candidates.add(recipe);
                    }
                }
            }
            Collections.shuffle(candidates, order);
            for (int[] candidate : candidates) {
                int candidateColor = mix(candidate);
                if (targets.stream().anyMatch(existing -> matches(existing, candidateColor))) continue;
                recipes.add(candidate);
                targets.add(candidateColor);
                if (recipes.size() == total) break;
            }
        }
        if (recipes.size() != total) throw new IllegalStateException("Insufficient unique mixes");
        return recipes.toArray(new int[0][]);
    }

    static int rounds() { return RECIPES.length; }
    static int paintColor(int index) { return PAINT[index]; }
    static int budget(int round) { return RECIPES[round].length; }

    static String nextDropHint(int round, List<Integer> drops) {
        int[] remaining = new int[NAMES.length];
        for (int index : RECIPES[round]) remaining[index]++;
        for (int index : drops) {
            if (--remaining[index] < 0) {
                return "There is an extra drop of " + NAMES[index] + ". Use Undo or Clear.";
            }
        }
        for (int index = 0; index < remaining.length; index++) {
            if (remaining[index] > 0) return "Add one drop of " + NAMES[index] + ". You can tap a color more than once.";
        }
        return "Your mix is ready. Tap Check mix.";
    }

    static int target(int round) {
        return mix(RECIPES[round]);
    }

    private static int mix(int[] recipe) {
        List<Integer> drops = new ArrayList<>(recipe.length);
        for (int index : recipe) drops.add(index);
        return mix(drops);
    }

    static int mix(List<Integer> drops) {
        int red = 0;
        int green = 0;
        int blue = 0;
        for (int index : drops) {
            int color = PAINT[index];
            red += channel(color, 16);
            green += channel(color, 8);
            blue += channel(color, 0);
        }
        int count = drops.size();
        return 0xff000000 | ((red / count) << 16) | ((green / count) << 8) | (blue / count);
    }

    static boolean matches(int target, int actual) {
        return Math.abs(channel(target, 16) - channel(actual, 16)) <= 7
            && Math.abs(channel(target, 8) - channel(actual, 8)) <= 7
            && Math.abs(channel(target, 0) - channel(actual, 0)) <= 7;
    }

    static String hint(int target, int actual) {
        int[] shifts = {16, 8, 0};
        String[] names = {"red", "green", "blue"};
        int largest = 0;
        String direction = "";
        for (int index = 0; index < shifts.length; index++) {
            int gap = channel(target, shifts[index]) - channel(actual, shifts[index]);
            if (Math.abs(gap) > largest) {
                largest = Math.abs(gap);
                direction = (gap > 0 ? "more " : "less ") + names[index];
            }
        }
        return "The target has " + direction + ". Undo a drop and try another color.";
    }

    private static int channel(int color, int shift) { return (color >> shift) & 255; }
}
