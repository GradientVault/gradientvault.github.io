package io.github.gradientvault.hueweft;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

public final class VerifyPuzzles {
    public static void main(String[] args) {
        var targets = new HashSet<Integer>();
        int maxDrops = 0;
        for (int round = 0; round < Puzzle.rounds(); round++) {
            int target = Puzzle.target(round);
            if (!targets.add(target)) throw new AssertionError("Duplicate target at " + round);
            List<Integer> drops = new ArrayList<>();
            for (int step = 0; step < Puzzle.budget(round); step++) {
                String hint = Puzzle.nextDropHint(round, drops);
                int index = 0;
                while (index < Puzzle.NAMES.length && !hint.startsWith("Add one drop of " + Puzzle.NAMES[index])) index++;
                if (index == Puzzle.NAMES.length) throw new AssertionError("Invalid hint at " + round);
                drops.add(index);
            }
            if (Puzzle.mix(drops) != target) throw new AssertionError("Unsolvable puzzle at " + round);
            maxDrops = Math.max(maxDrops, drops.size());
        }
        if (targets.size() != 120 || Puzzle.target(3) != 0xffce6996) {
            throw new AssertionError("Unexpected catalog size or changed tutorial target");
        }
        System.out.println("Verified " + targets.size() + " puzzles. Max drops: " + maxDrops);
    }
}
