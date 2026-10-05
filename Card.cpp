#include "Card.h"

Card::Card(CardCategory category, Species species, string name) : category(category), species(species), name(name)
{}

CardCategory Card::get_category()
{
    return category;
}

Species Card::get_species()
{
    return species;
}

string Card::get_name()
{
    return name;
}