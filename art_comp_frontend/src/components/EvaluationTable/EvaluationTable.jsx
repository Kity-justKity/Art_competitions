import React from 'react';
import styles from "./styles.module.css";

const EvaluationTable = ({ works, criteria, showCurrentEvaluation }) => {
return (
    <table className={styles.table}>
    <thead>
        <tr>
        <th className={styles.th}>Работа</th>
        {criteria.map(criterion => (
            <th key={criterion.id} className={styles.th}>
            <div className={styles.criterionHeader}>
                <span>{criterion.name}</span>
                <span className={styles.maxValue}>Макс. {criterion.max_evaluation}</span>
            </div>
            </th>
        ))}
        </tr>
    </thead>
    <tbody>
        {works.map(work => (
        <tr key={work.id} className={styles.tr}>
            <td className={styles.td}>
            <div className={styles.workPreview}>
                <h4 className={styles.workTitle}>{work.title}</h4>
                {work.images?.[0]?.file && (
                <img 
                    src={work.images[0].file} 
                    alt={work.title} 
                    className={styles.workImage} 
                />
                )}
            </div>
            </td>

            

            {criteria.map(criterion => (
                <td key={`${work.id}-${criterion.id}`} className={styles.td}>
                    <div className={styles.evaluationDisplay}>
                    {showCurrentEvaluation ? (
                        work.averageEvaluations[criterion.id] !== undefined ? (
                        <div className={styles.evaluationValue}>
                            {work.averageEvaluations[criterion.id].toFixed(2)}
                            {/* <span className={styles.maxEvaluation}> / {criterion.max_evaluation}</span> */}
                        </div>
                        ) : (
                        <div className={styles.noEvaluation}>—</div>
                        )
                    ) : (
                        <div className={styles.evaluationHidden}>Скрыто</div>
                    )}
                    </div>
                </td>
            ))}

            
        </tr>
        ))}
    </tbody>
    </table>
);
};

export default EvaluationTable;