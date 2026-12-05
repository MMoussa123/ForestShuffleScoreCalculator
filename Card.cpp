#include "Card.h"

Card::Card(CardCategory category, Species species) : category(category), species(species)
{}

CardCategory Card::get_category() const
{
    return category;
}

Species Card::get_species() const
{
    return species;
}

Scoring* Card::get_rule() const
{
    return rule;
}

void Card::set_rule(Scoring* newRule)
{
    rule = newRule;
}

bool Card::belongsToCategory(CardCategory target) const
{
    // Check the card's primary category
    if (category == target)
    {
        return true;
    }

    // Deer are also hooved animals
    if (target == CardCategory::HOOVE)
    {
        return species == Species::ROE_DEER ||
               species == Species::RED_DEER ||
               species == Species::FALLOW_DEER;
    }

    // Butterflies are also insects
    if (target == CardCategory::INSECT)
    {
        return species == Species::LARGE_TORTOISESHELL ||
               species == Species::CAMBERWELL_BEAUTY ||
               species == Species::PURPLE_EMPEROR ||
               species == Species::SILVER_WASHED_FRITILLARY ||
               species == Species::PEACOCK_BUTTERFLY;
    }

    return false;
}