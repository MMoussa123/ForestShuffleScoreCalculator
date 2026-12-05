#pragma once
#include "Scoring.h"

class CountRule : public Scoring
{
    private:
        int pointPer;
        Species targetSpecies;
        CardCategory targetCategory;
    
    public:    
    CountRule (int pointPer, Species targetSpecies, CardCategory targetCategory) :
    pointPer(pointPer), targetSpecies(targetSpecies), targetCategory(targetCategory) {}
    
    int calculateScore (const Card& card, const Forest& forest) const override
    {
        if (targetSpecies != Species::EMPTY)
        {
            return forest.countSpecies(targetSpecies) * pointPer;
        }

        if (targetCategory != CardCategory::EMPTY)
        {
            return forest.countCategory(targetCategory) * pointPer;
        }

        return 0;
        
    }
    
};