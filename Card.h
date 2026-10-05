#pragma once

#include <string>
#include <vector>
#include "Scoring.h"

using namespace std;

enum class CardCategory
{
    TREE, MAMMAL, BAT, HOOVE, DEER, INSECT, BIRD, BUTTERFLY, MUSHROOM, PLANT, AMPHIBIAN
};

enum class Species
{
    LINDEN, OAK, SILVER_FIR, BIRCH, BEECH, SYCAMORE, DOUGLAS_FIR, HORSE_CHESTNUT, EUROPEAN_HARE, 

};

class Card
{
    protected:
    CardCategory category;
    Species species;
    string name;
    Scoring* rule;

    public:
    Card(CardCategory caegory, Species species, string name);
    
    CardCategory get_category();
    Species get_species();
    string get_name();
    Scoring* get_rule();
};