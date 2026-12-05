#pragma once

#include "Game.h"
#include "Scoring.h"
#include "CaveScoringRule.h"

struct ScoreBreakdown
{
    int treeScore = 0;
    int animalScore = 0;
    int caveScore = 0;
    int totalScore = 0;
};

class ScoreCalculator
{
    public:
        // Calculate the score of one card.
        int calculateCardScore(const Card& card, const Forest& forest)
        {
            if (card.get_rule() == nullptr)
            {
                return 0;
            }

            return card.get_rule()->calculateScore(card, forest);
        }

        // Calculate the combined score of all trees.
        int calculateTreeScore(const Forest& forest)
        {
            int score = 0;

            for (const auto& tree : forest.getTrees())
            {
                score += calculateCardScore(*tree, forest);
            }

            return score;
        }

        // Calculate the combined score of all non-tree cards.
        int calculateAnimalScore(const Forest& forest)
        {
            int score = 0;

            for (const auto& animal : forest.getAnimals())
            {
                score += calculateCardScore(*animal, forest);
            }

            return score;
        }

        // Calculate the cave score.
        int calculateCaveScore(const Forest& forest)
        {
            return forest.getCave().size();
        }

        // Calculate all scoring components for one player.
        ScoreBreakdown calculateForestScore(const Forest& forest)
        {
            ScoreBreakdown score;

            score.treeScore = calculateTreeScore(forest);
            score.animalScore = calculateAnimalScore(forest);
            score.caveScore = calculateCaveScore(forest);

            score.totalScore = score.treeScore +
                               score.animalScore +
                               score.caveScore;

            return score;
        }

        // Calculate every player's score.
        vector<ScoreBreakdown> calculateGameScores(const Game& game)
        {
            vector<ScoreBreakdown> scores;

            for (const auto& forest : game.getForests())
            {
                scores.push_back(calculateForestScore(*forest));
            }

            return scores;
        }

        // Return the indices of the winning players, including ties.
        vector<int> getWinners(const vector<ScoreBreakdown>& scores)
        {
            vector<int> winners;

            if (scores.empty())
            {
                return winners;
            }

            int highestScore = scores[0].totalScore;

            for (int i = 0; i < static_cast<int>(scores.size()); ++i)
            {
                if (scores[i].totalScore > highestScore)
                {
                    highestScore = scores[i].totalScore;
                    winners.clear();
                    winners.push_back(i);
                }

                else if (scores[i].totalScore == highestScore)
                {
                    winners.push_back(i);
                }
            }

            return winners;
        }
};