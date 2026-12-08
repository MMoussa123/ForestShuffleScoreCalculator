#pragma once
#include "Scoring.h"

class SameSpeciesScoreRule : public Scoring
{
    private:
        Species targetAnimalSp; // look for this animal in the forest

    public:
        SameSpeciesScoreRule(Species targetAnimalSp) : targetAnimalSp(targetAnimalSp){}

        int calculateScore(const Card& card, const Forest& forest) const override
        {
            int count = forest.countSpecies(targetAnimalSp);

            switch (targetAnimalSp)
            {
                case Species::HORSE_CHESTNUT:
                {
                    // Horse Chestnuts score as one set: the first Horse Chestnut tree
                    // gets the whole set's points, every other one gets 0.
                    for (const auto& tree : forest.getTrees())
                    {
                        if (tree->get_species() == Species::HORSE_CHESTNUT)
                        {
                            if (tree != &card) { return 0; }
                            break;
                        }
                    }

                    int setSize = std::min(count, 7);   // count already includes Violet Carpenter Bees
                    return setSize * setSize;           // 1, 4, 9, 16, 25, 36, 49
                }

                case Species::FIREFLIES:
                    if (count == 1) { return 0; }

                    else if (count < 5)
                    {
                        return 5 * count;
                    }

                    return 20;

                case Species::FIRE_SALAMANDER:
                    switch (count)
                    {
                        case 0:
                            return 0;

                        case 1:
                            return 5;

                        case 2:
                            return 15;

                        default:
                            return 25;
                    }
            }

            return 0;
        }
};