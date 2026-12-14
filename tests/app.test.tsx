import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { App } from "../src/App.tsx";

describe("Kakehashi Studio UI integration", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true, progress: [], customCards: [], kanaStats: [], dailyActivity: [] }),
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders the Overview studio, sortable decks table, PrettyTabs Bridge Mode, and keyboard flashcards", () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Kakehashi Studio" })).toBeInTheDocument();
    expect(screen.getByText("Your bilingual speed advantages")).toBeInTheDocument();

    // Verify devand-ui PrettyTabs Bridge Mode selector switches cleanly
    const esTab = screen.getByRole("tab", { name: /^ES-MX$/i });
    fireEvent.click(esTab);
    expect(esTab).toHaveAttribute("aria-selected", "true");

    // Verify sortable decks table toggles aria-sort
    const deckSortBtn = screen.getByRole("button", { name: /^Deck/i });
    fireEvent.click(deckSortBtn);
    expect(deckSortBtn.closest("th")).toHaveAttribute("aria-sort", "ascending");

    // Navigate to FSRS Flashcards
    fireEvent.click(screen.getByRole("button", { name: /^Flashcards$/i }));
    expect(screen.getByRole("heading", { level: 1, name: "FSRS Flashcards" })).toBeInTheDocument();

    // Instant keyboard reveal via Space + grade via 3 (Good)
    fireEvent.keyDown(window, { code: "Space", key: " " });
    expect(screen.getByRole("group", { name: "Rate recall difficulty" })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "3" });
    // After grading, the next card starts unflipped on its Japanese front face
    expect(screen.getByRole("button", { name: /Flip card \(Tri-Bridge answer\)/i })).toBeInTheDocument();
  });

  it("navigates to Kana Dojo PrettyTabs & Sentence Forge stepper and verifies an SOV Japanese sentence", () => {
    render(<App />);

    // Kana Dojo matrix + PrettyTabs script switch + PrettyDetails accordion
    fireEvent.click(screen.getByRole("button", { name: /^Kana Dojo$/i }));
    expect(screen.getByText("Hiragana · ひらがな")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Katakana \(46\)/i }));
    expect(screen.getByText("Katakana · カタカナ")).toBeInTheDocument();
    expect(screen.getByText(/Why Mexican Spanish gives you a phonetic head start/i)).toBeInTheDocument();

    // Sentence Forge assembly check (Challenge 1: コンビニ で コーヒー を 買います)
    fireEvent.click(screen.getByRole("button", { name: /^Sentence Forge$/i }));
    expect(screen.getByRole("heading", { level: 2, name: "Morning Konbini Run" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /コンビニ/ }));
    fireEvent.click(screen.getByRole("button", { name: /で at \(action location\)/ }));
    fireEvent.click(screen.getByRole("button", { name: /コーヒー/ }));
    fireEvent.click(screen.getByRole("button", { name: /を \(direct object\)/ }));
    fireEvent.click(screen.getByRole("button", { name: /買います/ }));

    fireEvent.click(screen.getByRole("button", { name: /Verify sentence/i }));
    expect(screen.getByText("Exact natural Japanese")).toBeInTheDocument();
  });

  it("opens Stepbro 3-tab Studio modal with Motion Speed Inspector and draggable Pocket Reference Sheet", () => {
    render(<App />);

    // Open Studio modal
    fireEvent.click(screen.getByRole("button", { name: /Customize theme, navigation, and motion/i }));
    expect(screen.getByRole("heading", { level: 1, name: "Studio" })).toBeInTheDocument();

    // Switch vertical PrettyTabs to Study & Motion and change --motion-scale
    fireEvent.click(screen.getByRole("tab", { name: /Study & Motion/i }));
    expect(screen.getByText(/Audio & Motion Speed Inspector/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /0\.5× Slow/i }));
    expect(document.documentElement.style.getPropertyValue("--motion-scale")).toBe("2");

    // Close Studio and open Pocket Reference Bottom Sheet
    fireEvent.click(screen.getByRole("button", { name: /Close appearance studio/i }));
    const refButtons = screen.getAllByRole("button", { name: /Open Japanese pocket reference sheet/i });
    fireEvent.click(refButtons[0]!);
    expect(screen.getByRole("heading", { level: 1, name: "Japanese Pocket Reference" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Shortcuts & Swipes/i }));
    expect(screen.getByText(/0ms Keyboard-first Controls/i)).toBeInTheDocument();
  });

  it("switches the entire web app UI language live between English and Mexican Spanish (ADR-0009)", () => {
    render(<App />);

    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByRole("heading", { level: 1, name: "Kakehashi Studio" })).toBeInTheDocument();

    // 1-click header toggle flips the whole UI to Mexican Spanish
    fireEvent.click(screen.getByRole("button", { name: /^Interface language$/i }));
    expect(document.documentElement.lang).toBe("es-MX");
    expect(screen.getByRole("heading", { level: 1, name: "Estudio Kakehashi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Lecciones$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Dojo Kana$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Inmersión$/i })).toBeInTheDocument();

    // Toggle back to English cleanly
    fireEvent.click(screen.getByRole("button", { name: /^Idioma de la interfaz$/i }));
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByRole("heading", { level: 1, name: "Kakehashi Studio" })).toBeInTheDocument();
  });

  it("completes an interactive Guided Lesson end-to-end and awards XP (ADR-0009)", () => {
    render(<App />);

    // Open Guided Lessons view
    fireEvent.click(screen.getByRole("button", { name: /^Lessons$/i }));
    expect(screen.getByRole("heading", { level: 1, name: "Guided Lessons" })).toBeInTheDocument();

    // Start Lesson 1 (5 Pure Vowels)
    const startButtons = screen.getAllByRole("button", { name: /Start lesson/i });
    fireEvent.click(startButtons[0]!);

    // Step 1: Concept -> Continue
    expect(screen.getByText(/Spanish already gave you Japanese vowels/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));

    // Step 2: Compare -> Continue
    expect(screen.getByText(/Single vowel vs\. doubled vowel changes meaning/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));

    // Step 3: Quiz -> select correct option, verify, complete lesson
    fireEvent.click(screen.getByRole("radio", { name: /いえ \(i·e\)/i }));
    fireEvent.click(screen.getByRole("button", { name: /Check answer/i }));
    fireEvent.click(screen.getByRole("button", { name: /Complete lesson/i }));

    // Celebration screen renders with reward flashcard pin option
    expect(screen.getByRole("heading", { level: 2, name: "Lesson mastered!" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add key phrase to Flashcards/i })).toBeInTheDocument();
  });
});
