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
                    return (count < 7) ? count * count : 49;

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