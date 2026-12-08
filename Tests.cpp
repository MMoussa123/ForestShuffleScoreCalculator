#include "CardFactory.h"
#include "ScoreCalculator.h"
#include <iostream>
#include <memory>
#include <vector>
#include <stdexcept>

using S = Species;
using C = CardCategory;

// Each fixture owns its cards and keeps the factory and forests alive.
struct Fixture {
    Game game;
    std::unique_ptr<CardFactory> factory;
    std::vector<std::unique_ptr<Card>> cards;
    ScoreCalculator calculator;
    Fixture() {
        game.addPlayer("Player 1");
        game.addPlayer("Player 2");
        factory = std::make_unique<CardFactory>(game.getForests());
    }
    Card* make(S species) {
        cards.push_back(factory->createCard(species));
        return cards.back().get();
    }
    Tree* tree(S species, int player = 0) {
        auto* t = dynamic_cast<Tree*>(make(species));
        if (!t) throw std::runtime_error("Expected tree");
        game.getForest(player).addTree(t);
        return t;
    }
    Card* attach(Tree* t, S species, const std::string& position, int player = 0) {
        auto* c = make(species);
        if (!game.getForest(player).attachCard(t, c, position))
            throw std::runtime_error("Attachment failed");
        return c;
    }
    int score(Card* c, int player = 0) {
        return calculator.calculateCardScore(*c, game.getForest(player));
    }
};

int passed = 0, failed = 0;
void check(const std::string& name, int actual, int expected) {
    bool ok = actual == expected;
    std::cout << (ok ? "PASS " : "FAIL ") << name
              << " | expected " << expected << ", got " << actual << '\n';
    ok ? ++passed : ++failed;
}

int main() {
    // Database coverage: every enum species except EMPTY must be constructible.
    {
        Fixture f;
        check("Database size", f.factory->getAllSpecies().size(), static_cast<int>(S::POND_TURTLE));
        for (int i = 1; i <= static_cast<int>(S::POND_TURTLE); ++i) {
            auto s = static_cast<S>(i);
            try {
                auto* c = f.make(s);
                check("Create " + f.factory->getCardName(s), c && c->get_species() == s &&
                    c->get_category() == f.factory->getCardCategory(s) &&
                    ((dynamic_cast<Tree*>(c) != nullptr) == (c->get_category() == C::TREE)), 1);
            } catch (const std::exception& e) { std::cerr << e.what() << '\n'; check("Create species " + std::to_string(i), 0, 1); }
        }
    }
    {
        Fixture f;
        auto* t = f.tree(S::BIRCH);
        check("Birch", f.score(t), 1);
        check("Douglas fir", f.score(f.tree(S::DOUGLAS_FIR)), 5);
        check("Badger", f.score(f.attach(t,S::EUROPEAN_BADGER,"left")), 2);
        check("Owl", f.score(f.attach(t,S::TAWNY_OWL,"top")), 5);
        check("Raccoon no score", f.score(f.attach(t,S::RACCOON,"right")), 0);
        f.game.getForest(0).addToCave(f.make(S::WOLF));
        f.game.getForest(0).addToCave(f.make(S::BIRCH));
        auto b = f.calculator.calculateForestScore(f.game.getForest(0));
        check("Tree subtotal", b.treeScore, 6);
        check("Animal subtotal", b.animalScore, 7);
        check("Cave subtotal", b.caveScore, 2);
        check("Complete forest", b.totalScore, 15);
        auto scores = f.calculator.calculateGameScores(f.game);
        check("Game score count", scores.size(), 2);
        check("Empty forest", scores.at(1).totalScore, 0);
        check("Winner", f.calculator.getWinners(scores) == std::vector<int>{0}, 1);
        check("Tie", f.calculator.getWinners({b,b}) == std::vector<int>{0,1}, 1);
        check("No players", f.calculator.getWinners({}).empty(), 1);
    }
    {
        Fixture f;
        auto* t = f.tree(S::SILVER_FIR);
        auto* hare = f.attach(t,S::EUROPEAN_HARE,"left");
        f.attach(t,S::EUROPEAN_HARE,"left");
        auto* fox = f.attach(t,S::RED_FOX,"right");
        auto* ant = f.attach(t,S::WOOD_ANT,"bottom");
        f.attach(t,S::TAWNY_OWL,"top");
        check("Hare count", f.score(hare), 2);
        check("Fox count", f.score(fox), 4);
        check("Silver fir attachments", f.score(t), 10);
        check("Wood ant", f.score(ant), 2);
        check("Full tree", t->is_fully_occupied(), 1);
        auto* t2 = f.tree(S::BIRCH);
        check("Beech marten", f.score(f.attach(t2,S::BEECH_MARTEN,"left")), 5);
    }
    {
        Fixture f;
        auto* t = f.tree(S::OAK);
        auto* squirrel = f.attach(t,S::RED_SQUIRREL,"left");
        auto* lynx = f.attach(t,S::LYNX,"right");
        check("Squirrel on oak", f.score(squirrel), 5);
        check("Lynx without deer", f.score(lynx), 0);
        auto* t2 = f.tree(S::OAK);
        auto* roe = f.attach(t2,S::ROE_DEER,"left");
        roe->setMatchingSymbolCount(2);
        check("Lynx with deer", f.score(lynx), 10);
        check("Roe deer", f.score(roe), 6);
        f.attach(t2,S::VIOLET_CARPENTER_BEE,"bottom");
        check("Bee effective trees", f.game.getForest(0).countTrees(), 3);
        check("Bee physical trees", f.game.getForest(0).getTrees().size(), 2);
        check("Bee species count", f.game.getForest(0).countSpecies(S::OAK), 3);
        check("Roe deer with bee", f.score(roe), 6);

        roe->setMatchingSymbolCount(4);

        check("Roe deer with four matching symbols", f.score(roe), 12);
    }
    {
        Fixture f;
        auto* l = f.tree(S::LINDEN);
        auto* w = f.attach(l,S::GREAT_SPOTTED_WOODPECKER,"top");
        f.tree(S::LINDEN,1);
        check("Linden tie", f.score(l), 3);
        check("Woodpecker tie", f.score(w), 10);
        f.tree(S::LINDEN,1);
        check("Linden behind", f.score(l), 1);
        check("Woodpecker behind", f.score(w), 0);
    }
    // Lookup-rule checks test the returned value, not the unresolved set aggregation policy.
    {
        Fixture f;
        auto* t = f.tree(S::HORSE_CHESTNUT);
        f.tree(S::HORSE_CHESTNUT);
        check("Chestnut lookup", f.score(t), 4);
        auto* fly = f.attach(t,S::FIREFLIES,"bottom");
        auto* t2 = f.tree(S::BIRCH);
        f.attach(t2,S::FIREFLIES,"bottom");
        check("Fireflies lookup", f.score(fly), 10);
        auto* butterfly = f.attach(t,S::PEACOCK_BUTTERFLY,"left");
        f.attach(t2,S::PURPLE_EMPEROR,"left");
        check("Butterfly lookup", f.score(butterfly), 3);
        auto* salamander = f.attach(t,S::FIRE_SALAMANDER,"right");
        f.attach(t2,S::FIRE_SALAMANDER,"right");
        check("Salamander lookup", f.score(salamander), 15);
    }
    // Horse Chestnuts score as one set: the whole forest's total, not per tree.
    {
        auto chestnutTotal = [](int chestnuts, bool bee) {
            Fixture f;
            std::vector<Tree*> trees;
            for (int i = 0; i < chestnuts; ++i) trees.push_back(f.tree(S::HORSE_CHESTNUT));
            if (bee) f.attach(trees.back(), S::VIOLET_CARPENTER_BEE, "bottom");
            int total = 0;
            for (auto* t : trees) total += f.score(t);
            return total;
        };
        check("Chestnut set of 1", chestnutTotal(1, false), 1);
        check("Chestnut set of 2", chestnutTotal(2, false), 4);
        check("Chestnut set of 7", chestnutTotal(7, false), 49);
        check("Chestnut set of 8 caps at 49", chestnutTotal(8, false), 49);
        check("Chestnut set of 2 + bee", chestnutTotal(2, true), 9);
        check("Chestnut set of 6 + bee", chestnutTotal(6, true), 49);

        Fixture f;
        auto* first = f.tree(S::HORSE_CHESTNUT);
        f.tree(S::BIRCH);
        auto* second = f.tree(S::HORSE_CHESTNUT);
        check("Chestnut set on first tree", f.score(first), 4);
        check("Chestnut other trees score 0", f.score(second), 0);
    }
    std::cout << "\n" << passed << " passed, " << failed << " failed\n";
    std::cout << "Set aggregation and remaining species scoring require further verification.\n";
    return failed == 0 ? 0 : 1;
}
