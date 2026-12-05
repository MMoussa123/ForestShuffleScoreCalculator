#pragma once
#include "Scoring.h"

class CountAttachedRule : public Scoring
{
    private:
        int pointPer;
        string position;

    public:
        CountAttachedRule(int pointPer, string position) : pointPer(pointPer), position(position) {}

        // Calculate the score based on how many cards are attached to the specified position
        int calculateScore(const Card& card, const Forest& forest) const override
        {
            // Silver fir: if the position is "all", count all attached cards to this tree
            if (position == "all")
            {
                const Tree* tree = dynamic_cast<const Tree*>(&card);

                if (tree != nullptr)
                {
                    return tree->get_attached_count() * pointPer;
                }

                return 0;
            }
            
            
            int count = 0;
            
            switch (position == "top" ? 1 :
                    position == "bottom" ? 2 :
                    position == "left" ? 3 :
                    position == "right" ? 4 : 0)
            {
                case 1:
                    for (auto& tree : forest.getTrees())
                    {
                        count += tree->get_top().size();
                    }
                    break;

                case 2:
                    for (auto& tree : forest.getTrees())
                    {
                        count += tree->get_bottom().size();
                    }
                    break;

                case 3:
                    for (auto& tree : forest.getTrees())
                    {
                        count += tree->get_left().size();
                    }
                    break;

                case 4:
                    for (auto& tree : forest.getTrees())
                    {
                        count += tree->get_right().size();
                    }
                    break;
            }

            return count * pointPer;
        }
};