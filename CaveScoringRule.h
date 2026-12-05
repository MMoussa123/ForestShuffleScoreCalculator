#pragma once
#include "Scoring.h"

class CaveScoringRule : public Scoring
{
    public:
        CaveScoringRule() {}

        int calculateScore(const Card& card, const Forest& forest) const override
        {
            return forest.getCave().size();
        }
};