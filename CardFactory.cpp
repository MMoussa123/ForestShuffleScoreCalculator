#include "CardFactory.h"
#include "Tree.h"
#include "FixedScoreRule.h"
#include "CountRule.h"
#include "CountAttachedRule.h"
#include "ConditionalScore.h"
#include "SameSpeciesScoreRule.h"
#include "SameCategoryScoreRule.h"
#include "SpecificSpeciesRules.h"
#include <algorithm>
#include <stdexcept>
#include <utility>

using S = Species;
using C = CardCategory;

CardFactory::CardFactory(const std::vector<const Forest*>& forests)
{
    for (auto forest : forests)
        if (!forest) throw std::invalid_argument("Null forest pointer");
    initializeDatabase(forests);
}

void CardFactory::initializeDatabase(const std::vector<const Forest*>& forests)
{
    auto add = [this](S species, const char* name, C category, std::unique_ptr<Scoring> rule = nullptr)
    {
        cardDatabase.emplace(species, CardDefinition{name, category, std::move(rule)});
    };

    auto fixed = [](int points) { return std::make_unique<FixedScoreRule>(points); };

    auto speciesCount = [](int points, S species)
    {
        return std::make_unique<CountRule>(points, species, C::EMPTY);
    };

    auto categoryCount = [](int points, C category)
    {
        return std::make_unique<CountRule>(points, S::EMPTY, category);
    };

    auto conditional = [](int points, char type, S animal = S::EMPTY,
                          S tree = S::EMPTY, C category = C::EMPTY, int count = 0)
    {
        return std::make_unique<ConditionalScore>(points, type, animal, tree, category, count);
    };

    auto specific = [&forests]() { return std::make_unique<SpecificSpeciesRules>(forests); };

    auto sameSpecies = [](S species) { return std::make_unique<SameSpeciesScoreRule>(species); };

    auto sameCategory = [](C category) { return std::make_unique<SameCategoryScoreRule>(category); };

    // Trees
    add(S::LINDEN, "Linden", C::TREE, specific());
    add(S::OAK, "Oak", C::TREE, conditional(10, 3));
    add(S::SILVER_FIR, "Silver Fir", C::TREE, std::make_unique<CountAttachedRule>(2, "all"));
    add(S::BIRCH, "Birch", C::TREE, fixed(1));
    add(S::BEECH, "Beech", C::TREE, conditional(5, 7, S::EMPTY, S::BEECH, C::EMPTY, 4));
    add(S::SYCAMORE, "Sycamore", C::TREE, categoryCount(1, C::TREE));
    add(S::DOUGLAS_FIR, "Douglas Fir", C::TREE, fixed(5));
    add(S::HORSE_CHESTNUT, "Horse Chestnut", C::TREE, sameSpecies(S::HORSE_CHESTNUT));

    // Mammals
    add(S::EUROPEAN_HARE, "European Hare", C::MAMMAL, speciesCount(1, S::EUROPEAN_HARE));
    add(S::RACCOON, "Raccoon", C::MAMMAL);
    add(S::EUROPEAN_BADGER, "European Badger", C::MAMMAL, fixed(2));
    add(S::RED_FOX, "Red Fox", C::MAMMAL, speciesCount(2, S::EUROPEAN_HARE));
    add(S::BROWN_BEAR, "Brown Bear", C::MAMMAL);
    add(S::BEECH_MARTEN, "Beech Marten", C::MAMMAL, specific());
    add(S::LYNX, "Lynx", C::MAMMAL, conditional(10, 1, S::ROE_DEER));
    add(S::EUROPEAN_FAT_DORMOUSE, "European Fat Dormouse", C::MAMMAL, conditional(15, 5, S::EMPTY, S::EMPTY, C::BAT));
    add(S::WOLF, "Wolf", C::MAMMAL, categoryCount(5, C::DEER));
    add(S::SQUEAKER, "Squeaker", C::MAMMAL, fixed(1));
    add(S::RED_SQUIRREL, "Red Squirrel", C::MAMMAL, conditional(5, 2, S::EMPTY, S::OAK));
    add(S::MOLE, "Mole", C::MAMMAL);
    add(S::HEDGEHOG, "Hedgehog", C::MAMMAL, categoryCount(2, C::BUTTERFLY));

    // Bats, hooves and deer
    add(S::GREATER_HORSESHOE_BAT, "Greater Horseshoe Bat", C::BAT, sameCategory(C::BAT));
    add(S::BROWN_LONG_EARED_BAT, "Brown Long-Eared Bat", C::BAT, sameCategory(C::BAT));
    add(S::BARBASTELLE_BAT, "Barbastelle Bat", C::BAT, sameCategory(C::BAT));
    add(S::BECHSTEINS_BAT, "Bechstein's Bat", C::BAT, sameCategory(C::BAT));
    add(S::WILD_BOAR, "Wild Boar", C::HOOVE, conditional(10, 1, S::SQUEAKER));
    add(S::ROE_DEER, "Roe Deer", C::DEER, conditional(3, 8));
    add(S::RED_DEER, "Red Deer", C::DEER, specific());
    add(S::FALLOW_DEER, "Fallow Deer", C::DEER, specific());

    // Insects
    add(S::GNAT, "Gnat", C::INSECT, categoryCount(1, C::BAT));
    add(S::VIOLET_CARPENTER_BEE, "Violet Carpenter Bee", C::INSECT); // Modifier handled by Forest.
    add(S::FIREFLIES, "Fireflies", C::INSECT, sameSpecies(S::FIREFLIES));
    add(S::WOOD_ANT, "Wood Ant", C::INSECT, std::make_unique<CountAttachedRule>(2, "bottom"));
    add(S::STAG_BEETLE, "Stag Beetle", C::INSECT, categoryCount(1, C::MAMMAL));

    // Birds
    add(S::GREAT_SPOTTED_WOODPECKER, "Great Spotted Woodpecker", C::BIRD, specific());
    add(S::CHAFFINCH, "Chaffinch", C::BIRD, conditional(5, 2, S::EMPTY, S::BEECH));
    add(S::BULLFINCH, "Bullfinch", C::BIRD, categoryCount(2, C::INSECT));
    add(S::TAWNY_OWL, "Tawny Owl", C::BIRD, fixed(5));
    add(S::EURASIAN_JAY, "Eurasian Jay", C::BIRD, fixed(3));
    add(S::GOSHAWK, "Goshawk", C::BIRD, categoryCount(3, C::BIRD));

    // Butterflies
    add(S::LARGE_TORTOISESHELL, "Large Tortoiseshell", C::BUTTERFLY, sameCategory(C::BUTTERFLY));
    add(S::CAMBERWELL_BEAUTY, "Camberwell Beauty", C::BUTTERFLY, sameCategory(C::BUTTERFLY));
    add(S::PURPLE_EMPEROR, "Purple Emperor", C::BUTTERFLY, sameCategory(C::BUTTERFLY));
    add(S::SILVER_WASHED_FRITILLARY, "Silver-Washed Fritillary", C::BUTTERFLY, sameCategory(C::BUTTERFLY));
    add(S::PEACOCK_BUTTERFLY, "Peacock Butterfly", C::BUTTERFLY, sameCategory(C::BUTTERFLY));

    // Mushrooms
    add(S::PENNY_BUN, "Penny Bun", C::MUSHROOM);
    add(S::PARASOL_MUSHROOM, "Parasol Mushroom", C::MUSHROOM);
    add(S::CHANTERELLE, "Chanterelle", C::MUSHROOM);
    add(S::FLY_AGARIC, "Fly Agaric", C::MUSHROOM);

    // Plants
    add(S::BLACKBERRIES, "Blackberries", C::PLANT, categoryCount(2, C::PLANT));
    add(S::WILD_STRAWBERRIES, "Wild Strawberries", C::PLANT, conditional(10, 3));
    add(S::TREE_FERNS, "Tree Ferns", C::PLANT, specific());
    add(S::MOSS, "Moss", C::PLANT, conditional(10, 4, S::EMPTY, S::EMPTY, C::EMPTY, 10));

    // Amphibians (following the categories in the supplied card list)
    add(S::COMMON_TOAD, "Common Toad", C::AMPHIBIAN, conditional(5, 6, S::COMMON_TOAD, S::EMPTY, C::EMPTY, 2));
    add(S::TREE_FROG, "Tree Frog", C::AMPHIBIAN, speciesCount(5, S::GNAT));
    add(S::FIRE_SALAMANDER, "Fire Salamander", C::AMPHIBIAN, sameSpecies(S::FIRE_SALAMANDER));
    add(S::POND_TURTLE, "Pond Turtle", C::AMPHIBIAN, fixed(5));
}

const CardDefinition& CardFactory::getDefinition(Species species) const
{
    return cardDatabase.at(species);
}

std::unique_ptr<Card> CardFactory::createCard(Species species) const
{
    const auto& definition = getDefinition(species);
    std::unique_ptr<Card> card;

    if (definition.category == C::TREE)
        card = std::make_unique<Tree>(definition.category, species);

    else
        card = std::make_unique<Card>(definition.category, species);

    card->set_rule(definition.rule.get());
    return card;
}

std::string CardFactory::getCardName(Species species) const { return getDefinition(species).name; }

CardCategory CardFactory::getCardCategory(Species species) const { return getDefinition(species).category; }

Scoring* CardFactory::getScoringRule(Species species) const { return getDefinition(species).rule.get(); }

std::vector<Species> CardFactory::getAllSpecies() const
{
    std::vector<Species> result;
    result.reserve(cardDatabase.size());

    for (const auto& entry : cardDatabase) result.push_back(entry.first);

    std::sort(result.begin(), result.end());
    
    return result;
}
