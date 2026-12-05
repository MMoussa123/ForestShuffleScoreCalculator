#pragma once

#include <string>
#include <vector>

using namespace std;

enum class CardCategory
{
    EMPTY, TREE, MAMMAL, BAT, HOOVE, DEER, INSECT, BIRD, BUTTERFLY, MUSHROOM, PLANT, AMPHIBIAN
};

enum class Species
{
    EMPTY, LINDEN, OAK, SILVER_FIR, BIRCH, BEECH, SYCAMORE, DOUGLAS_FIR, HORSE_CHESTNUT, EUROPEAN_HARE, RACCOON, EUROPEAN_BADGER,
    RED_FOX, BROWN_BEAR, BEECH_MARTEN, LYNX, EUROPEAN_FAT_DORMOUSE, WOLF, SQUEAKER, RED_SQUIRREL, MOLE, HEDGEHOG, GREATER_HORSESHOE_BAT,
    BROWN_LONG_EARED_BAT, BARBASTELLE_BAT, BECHSTEINS_BAT, WILD_BOAR, ROE_DEER, RED_DEER, FALLOW_DEER, GNAT, VIOLET_CARPENTER_BEE,
    FIREFLIES, WOOD_ANT, STAG_BEETLE, GREAT_SPOTTED_WOODPECKER, CHAFFINCH, BULLFINCH, TAWNY_OWL, EURASIAN_JAY, GOSHAWK, LARGE_TORTOISESHELL,
    CAMBERWELL_BEAUTY, PURPLE_EMPEROR, SILVER_WASHED_FRITILLARY, PEACOCK_BUTTERFLY, PENNY_BUN, PARASOL_MUSHROOM, CHANTERELLE,
    FLY_AGARIC, BLACKBERRIES, WILD_STRAWBERRIES, TREE_FERNS, MOSS, COMMON_TOAD, TREE_FROG, FIRE_SALAMANDER, POND_TURTLE
};

class Scoring;

class Card
{
    protected:
    CardCategory category;
    Species species;
    Scoring* rule = nullptr;
    int matchingSymbolCount = 0;

    public:
    Card(CardCategory caegory, Species species);
    virtual ~Card() = default;
    
    CardCategory get_category() const;
    Species get_species() const;
    Scoring* get_rule() const;
    void set_rule(Scoring* newRule);
    bool belongsToCategory(CardCategory target) const;

    void setMatchingSymbolCount(int count)
    {
        matchingSymbolCount = count;
    }

    int getMatchingSymbolCount() const
    {
        return matchingSymbolCount;
    }
};